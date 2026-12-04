package ru.mathframe.board;

import android.app.Activity;
import android.app.Application;
import android.os.Bundle;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.Base64;
import android.widget.Toast;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.Signature;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.UUID;

import javax.net.ssl.HttpsURLConnection;

/** Non-WebView update channel. Android still controls APK installation and confirmation. */
public final class BoardUpdater {
    private static final String APP = "ru.mathframe.board";
    private static final String APK = "MathFrame-Board-android.apk";
    private static final String RELEASE = "https://github.com/DaniksGames5242/MathFrame/releases/download/";
    private static final String FEED = RELEASE + "desktop-latest/board-updates.json";
    private static final String ACTION = APP + ".BOARD_UPDATE_STATUS";
    private static final int MAX_FEED = 65536;
    private static final int MAX_APK = 256 * 1024 * 1024;
    private static final AtomicBoolean busy = new AtomicBoolean(false);
    private static WeakReference<BoardUpdater> activeUpdater = new WeakReference<>(null);
    private final Activity activity;
    private final WebView board;
    private volatile int offeredBuild = -1;
    private volatile FlushWait pendingFlush;
    // Accessed only on the Activity UI thread. A successful install replaces the running process.
    private AlertDialog installLock;
    private int lockedSession = -1;
    private boolean returningFromSettings;

    private final Application.ActivityLifecycleCallbacks lifecycle = new Application.ActivityLifecycleCallbacks() {
        public void onActivityCreated(Activity a, Bundle state) {}
        public void onActivityStarted(Activity a) {}
        public void onActivityPaused(Activity a) {}
        public void onActivityStopped(Activity a) {}
        public void onActivitySaveInstanceState(Activity a, Bundle state) {}
        public void onActivityDestroyed(Activity a) {
            if (a == activity) activity.getApplication().unregisterActivityLifecycleCallbacks(this);
        }
        public void onActivityResumed(Activity a) {
            if (a != activity) return;
            if (returningFromSettings) {
                returningFromSettings = false;
                if (Build.VERSION.SDK_INT >= 26 && activity.getPackageManager().canRequestPackageInstalls())
                    new Handler(Looper.getMainLooper()).post(() -> check(true));
                else message("Разрешение не выдано. Установка не запускалась.");
            }
            int id = lockedSession;
            if (id >= 0) new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (lockedSession != id) return;
                try {
                    if (activity.getPackageManager().getPackageInstaller().getSessionInfo(id) == null) {
                        clearSession(activity, id);
                        unlockBoard(id);
                    }
                } catch (RuntimeException unavailable) { /* Keep the board locked until Android attests cancellation. */ }
            }, 500);
        }
    };

    private static final class FlushWait {
        final String nonce = UUID.randomUUID().toString();
        final CountDownLatch done = new CountDownLatch(1);
        volatile boolean ok;
        final AtomicBoolean consumed = new AtomicBoolean(false);
    }

    public final class FlushBridge {
        @JavascriptInterface public void done(String nonce, boolean success) {
            FlushWait f = pendingFlush;
            if (f != null && f.nonce.equals(nonce) && f.consumed.compareAndSet(false,true)) {
                f.ok = success;
                f.done.countDown();
            }
        }
    }

    public BoardUpdater(Activity activity, WebView board) {
        this.activity = activity;
        this.board = board;
        activity.getApplication().registerActivityLifecycleCallbacks(lifecycle);
        board.addJavascriptInterface(new FlushBridge(), "MFBoardUpdateStorage");
        synchronized (BoardUpdater.class) { activeUpdater = new WeakReference<>(this); }
        // Never allow a recreated Activity to edit while an older, committed session could install.
        int leftover = activity.getSharedPreferences("board_update", Context.MODE_PRIVATE).getInt("session", -1);
        if (leftover >= 0) {
            if (abandon(activity, leftover)) clearSession(activity, leftover);
            else activity.runOnUiThread(() -> lockBoard(leftover));
        }
    }

    public void schedule() {
        new Handler(Looper.getMainLooper()).postDelayed(() -> { if (visible()) check(false); }, 6500);
    }

    public void check(boolean manual) {
        if (!visible() || lockedSession >= 0 || !busy.compareAndSet(false, true)) return;
        new Thread(() -> {
            try {
                byte[] keyBytes;
                try (InputStream pem = activity.getAssets().open("update-public.pem")) { keyBytes = readBounded(pem, 8192); }
                catch (java.io.FileNotFoundException missing) {
                    if (manual) message("В этой сборке не настроен доверенный источник обновлений.");
                    return;
                }
                PackageInfo installed = activity.getPackageManager().getPackageInfo(APP, signatureFlags());
                String pem = new String(keyBytes, StandardCharsets.US_ASCII)
                        .replace("-----BEGIN PUBLIC KEY-----", "").replace("-----END PUBLIC KEY-----", "").replaceAll("\\s", "");
                RSAPublicKey key = (RSAPublicKey) KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(pem, Base64.NO_WRAP)));
                require(key.getModulus().bitLength() >= 2048);
                JSONObject envelope;
                HttpsURLConnection cn = open(FEED);
                try (InputStream in = cn.getInputStream()) {
                    envelope = new JSONObject(new String(readBounded(in, MAX_FEED), StandardCharsets.UTF_8));
                } finally { cn.disconnect(); }
                byte[] payload = Base64.decode(envelope.getString("payload"), Base64.NO_WRAP);
                byte[] signature = Base64.decode(envelope.getString("signature"), Base64.NO_WRAP);
                Signature verify = Signature.getInstance("SHA256withRSA");
                verify.initVerify(key); verify.update(payload);
                require(verify.verify(signature));
                JSONObject release = new JSONObject(new String(payload, StandardCharsets.UTF_8));
                int number = release.getInt("build");
                String ver = release.getString("version"), tag = release.getString("tag");
                require(release.getInt("schema") == 1 && APP.equals(release.getString("app")) && number > 0 &&
                        ver.equals("1.0." + number) && tag.matches("board-build-" + number + "-[1-9][0-9]{0,5}"));
                if (number <= version(installed)) {
                    if (manual) message("Установлена актуальная версия доски.");
                    return;
                }
                JSONObject asset = release.getJSONObject("assets").optJSONObject("android");
                if (asset == null) {
                    if (manual) message("Для Android пока нет проверенного обновления.");
                    return;
                }
                long size = asset.getLong("size");
                String sha = asset.getString("sha256");
                require(APK.equals(asset.getString("name")) && size > 0 && size <= MAX_APK && sha.matches("[0-9a-f]{64}"));
                activity.runOnUiThread(() -> {
                    if (!visible() || (!manual && offeredBuild == number)) return;
                    offeredBuild = number;
                    new AlertDialog.Builder(activity).setTitle("Доступна проверенная версия " + ver)
                            .setMessage("Доска скачает и проверит APK. После сохранения Android попросит подтвердить установку. Локальные доски не удаляются.")
                            .setNegativeButton("Позже", null)
                            .setPositiveButton("Обновить", (dialog, which) -> begin(tag, number, ver, size, sha))
                            .show();
                });
            } catch (Exception e) {
                if (manual) message("Не удалось проверить обновление. Текущая версия не изменена. Проверьте сеть и повторите позже.");
            } finally { busy.set(false); }
        }, "board-update-check").start();
    }

    private boolean visible() { return !activity.isFinishing() && !activity.isDestroyed(); }
    private void message(String s) { activity.runOnUiThread(() -> { if (visible()) Toast.makeText(activity, s, Toast.LENGTH_LONG).show(); }); }

    private void begin(String tag, int build, String ver, long size, String sha) {
        PackageManager pm = activity.getPackageManager();
        if (Build.VERSION.SDK_INT >= 26 && !pm.canRequestPackageInstalls()) {
            new AlertDialog.Builder(activity).setTitle("Подтверждение Android")
                    .setMessage("Android не разрешает этому приложению передавать APK системному установщику. Если доверяете источнику, разрешите это для MathFrame, затем снова выберите обновление. Системная защита не отключается.")
                    .setNegativeButton("Отмена", null)
                    .setPositiveButton("Открыть настройки", (d, w) -> {
                        offeredBuild = -1;
                        returningFromSettings = true;
                        try { activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + APP))); }
                        catch (Exception ex) {
                            returningFromSettings = false;
                            message("Откройте настройки установки приложений Android вручную.");
                        }
                    }).show();
            return;
        }
        if (!busy.compareAndSet(false, true)) return;
        message("Скачивается проверенное обновление…");
        new Thread(() -> {
            File tmp = null;
            int id = -1;
            PackageInstaller pi = pm.getPackageInstaller();
            try {
                tmp = File.createTempFile("board-update-", ".apk", activity.getCacheDir());
                HttpsURLConnection cn = open(RELEASE + tag + "/" + APK);
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                try (InputStream in = cn.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                    long count = 0;
                    byte[] buf = new byte[32768];
                    for (int n; (n = in.read(buf)) >= 0;) {
                        count += n; require(count <= size);
                        digest.update(buf, 0, n); out.write(buf, 0, n);
                    }
                    require(count == size && sha.equals(hex(digest.digest())));
                    out.getFD().sync();
                } finally { cn.disconnect(); }
                PackageInfo installed = pm.getPackageInfo(APP, signatureFlags());
                PackageInfo candidate = pm.getPackageArchiveInfo(tmp.getAbsolutePath(), signatureFlags());
                require(candidate != null && APP.equals(candidate.packageName) &&
                        ver.equals(candidate.versionName) && version(candidate) == build &&
                        version(candidate) > version(installed) && sameSigner(installed, candidate));
                if (!visible()) return;
                PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                params.setAppPackageName(APP);
                params.setSize(size);
                if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
                id = pi.createSession(params);
                try (PackageInstaller.Session session = pi.openSession(id);
                     InputStream in = new java.io.FileInputStream(tmp);
                     OutputStream out = session.openWrite("base.apk", 0, size)) {
                    byte[] buf = new byte[32768];
                    for (int n; (n=in.read(buf)) >= 0;) out.write(buf,0,n);
                    session.fsync(out);
                }
                Intent result = new Intent(activity, InstallResult.class).setAction(ACTION);
                int flags = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= 31) flags |= PendingIntent.FLAG_MUTABLE;
                PendingIntent callback = PendingIntent.getBroadcast(activity, id, result, flags);
                require(activity.getSharedPreferences("board_update", Context.MODE_PRIVATE)
                        .edit().putInt("session",id).commit());
                try (PackageInstaller.Session session = pi.openSession(id)) {
                    // APK has already been fully staged and fsynced. Lock input and save immediately before committing.
                    if (!flushBoard(id)) {
                        offeredBuild = -1;
                        message("Доска ещё не сохранилась или не отправила изменения. Обновление отложено.");
                        return;
                    }
                    require(activity.getSharedPreferences("board_update", Context.MODE_PRIVATE).getInt("session", -1) == id);
                    session.commit(callback.getIntentSender());
                }
                id = -1;
            } catch (Exception e) {
                offeredBuild = -1;
                message("Установка не началась. APK не прошёл проверку или недоступен. При другой подписи не удаляйте доску: сначала сохраните локальные чертежи.");
            } finally {
                if (id >= 0 && abandon(activity, id)) {
                    clearSession(activity, id);
                    unlockBoard(id);
                }
                if (tmp != null) tmp.delete();
                busy.set(false);
            }
        }, "board-update-install").start();
    }

    private boolean flushBoard(int id) throws InterruptedException {
        FlushWait f = new FlushWait();
        pendingFlush = f;
        try {
            activity.runOnUiThread(() -> {
                Uri u = board.getUrl() == null ? Uri.EMPTY : Uri.parse(board.getUrl());
                if (!visible() || !"https".equals(u.getScheme()) || !"appassets.androidplatform.net".equals(u.getHost()) ||
                        u.getPort() != -1 || u.getUserInfo() != null ||
                        !("/board/".equals(u.getEncodedPath()) || "/board/index.html".equals(u.getEncodedPath()))) {
                    f.done.countDown(); return;
                }
                if (!lockBoard(id)) { f.done.countDown(); return; }
                String call = "(()=>{const n=" + JSONObject.quote(f.nonce) +
                    ";const done=v=>MFBoardUpdateStorage.done(n,v===true);" +
                    "try{ if(location.protocol!=='https:'||location.host!=='appassets.androidplatform.net'||!['/board/','/board/index.html'].includes(location.pathname)||typeof window.MFBoardFlushForUpdate!=='function')return done(false);" +
                    "Promise.resolve(window.MFBoardFlushForUpdate()).then(done,()=>done(false)); }" +
                    "catch(e){done(false);} })();";
                board.evaluateJavascript(call, null);
            });
            return f.done.await(8, TimeUnit.SECONDS) && f.ok && visible();
        } finally { pendingFlush = null; }
    }

    private boolean lockBoard(int id) {
        if (!visible()) return false;
        if (lockedSession == id && installLock != null && installLock.isShowing()) return true;
        if (lockedSession >= 0) return false;
        lockedSession = id;
        board.clearFocus();
        Object input = activity.getSystemService(Context.INPUT_METHOD_SERVICE);
        if (input instanceof android.view.inputmethod.InputMethodManager)
            ((android.view.inputmethod.InputMethodManager) input).hideSoftInputFromWindow(board.getWindowToken(), 0);
        installLock = new AlertDialog.Builder(activity).setTitle("Установка обновления")
                .setMessage("Доска сохраняется. Редактирование возобновится после отмены или ошибки установки.")
                .setCancelable(false)
                .setNegativeButton("Отменить обновление", null).create();
        try {
            installLock.show();
        } catch (RuntimeException e) {
            lockedSession = -1;
            installLock = null;
            return false;
        }
        installLock.getButton(AlertDialog.BUTTON_NEGATIVE).setOnClickListener(v -> {
            if (abandon(activity, id)) {
                clearSession(activity, id);
                unlockBoard(id);
            } else {
                message("Android ещё завершает установку. Дождитесь системного результата.");
            }
        });
        return true;
    }

    private void unlockBoard(int id) {
        activity.runOnUiThread(() -> {
            if (lockedSession != id) return;
            lockedSession = -1;
            offeredBuild = -1;
            if (installLock != null) installLock.dismiss();
            installLock = null;
        });
    }

    private static boolean abandon(Context context, int id) {
        PackageInstaller p = context.getPackageManager().getPackageInstaller();
        try { p.abandonSession(id); return true; }
        catch (RuntimeException e) {
            try { return p.getSessionInfo(id) == null; }
            catch (RuntimeException unavailable) { return false; }
        }
    }

    private static void clearSession(Context context, int id) {
        android.content.SharedPreferences store = context.getSharedPreferences("board_update", Context.MODE_PRIVATE);
        synchronized (BoardUpdater.class) {
            if (store.getInt("session", -1) == id) store.edit().remove("session").commit();
        }
    }

    private static int signatureFlags() { return Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES; }
    private static long version(PackageInfo p) { return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode; }
    private static android.content.pm.Signature[] signatures(PackageInfo p) {
        return Build.VERSION.SDK_INT >= 28 ? (p.signingInfo == null ? null : p.signingInfo.getApkContentsSigners()) : p.signatures;
    }
    private static boolean sameSigner(PackageInfo a, PackageInfo b) {
        android.content.pm.Signature[] as = signatures(a), bs = signatures(b);
        return as != null && bs != null && as.length == 1 && bs.length == 1 && Arrays.equals(as[0].toByteArray(), bs[0].toByteArray());
    }
    private static void require(boolean valid) throws java.io.IOException {
        if (!valid) throw new java.io.IOException("Непроверенное обновление");
    }
    private static byte[] readBounded(InputStream stream, int max) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        for (int n; (n = stream.read(buf)) >= 0;) { require(out.size() + n <= max); out.write(buf, 0, n); }
        return out.toByteArray();
    }
    private static String hex(byte[] digest) {
        StringBuilder s = new StringBuilder(digest.length * 2);
        for (byte b : digest) { int n = b & 255; s.append(Character.forDigit(n >> 4,16)).append(Character.forDigit(n & 15,16)); }
        return s.toString();
    }
    private static HttpsURLConnection open(String location) throws Exception {
        URL url = new URL(location);
        for (int redirects=0; redirects<6; redirects++) {
            String h = url.getHost();
            require(url.getProtocol().equals("https") && url.getPort() == -1 && url.getUserInfo() == null && url.getRef() == null &&
                    ((h.equals("github.com") && url.getPath().startsWith("/DaniksGames5242/MathFrame/releases/download/")) ||
                    h.equals("release-assets.githubusercontent.com") || h.equals("objects.githubusercontent.com")));
            HttpsURLConnection c = (HttpsURLConnection) url.openConnection();
            c.setInstanceFollowRedirects(false); c.setConnectTimeout(12000); c.setReadTimeout(25000);
            c.setUseCaches(false);
            int status = c.getResponseCode();
            if (status == 200) return c;
            String candidate = c.getHeaderField("Location"); c.disconnect();
            require(status >= 300 && status < 400 && candidate != null);
            url = new URL(url, candidate);
        }
        throw new java.io.IOException("Слишком много переадресаций");
    }

    /** Explicit PendingIntent target; the manifest marks it non-exported. */
    public static final class InstallResult extends BroadcastReceiver {
        @Override public void onReceive(Context context, Intent intent) {
            if (!ACTION.equals(intent.getAction())) return;
            final int id = intent.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1);
            final int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            android.content.SharedPreferences store = context.getSharedPreferences("board_update", Context.MODE_PRIVATE);
            if (id < 0 || id != store.getInt("session", -1)) return;
            BoardUpdater updater;
            synchronized (BoardUpdater.class) { updater = activeUpdater.get(); }
            if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent confirmation = Build.VERSION.SDK_INT >= 33 ? intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class) : intent.getParcelableExtra(Intent.EXTRA_INTENT);
                if (confirmation != null && updater != null && updater.visible() && updater.lockedSession == id) {
                    try { updater.activity.startActivity(confirmation); return; } catch (Exception ignored) {}
                }
                if (abandon(context, id)) {
                    clearSession(context, id);
                    if (updater != null) updater.unlockBoard(id);
                }
                Toast.makeText(context, "Откройте доску и повторите обновление для подтверждения Android.", Toast.LENGTH_LONG).show();
                return;
            }
            clearSession(context, id);
            if (updater != null) updater.unlockBoard(id);
            if (status != PackageInstaller.STATUS_SUCCESS)
                Toast.makeText(context, "Android не установил обновление. Текущая доска не изменена.", Toast.LENGTH_LONG).show();
        }
    }
}
