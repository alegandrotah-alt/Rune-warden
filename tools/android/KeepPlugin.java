package com.runewarden.game;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Keeps the player's progress outside the web page, so that no cleared page, removed app or new phone loses it:
 * get/put: a copy in the app's own settings file, written to disk at once. Android's backup takes that file along.
 * copy: a text file in Documents/Rune Warden, which stays on the phone when the app is removed (Android 10 and up).
 * share: hands a copy to another app. open: a web address in the phone's browser (the newest app on GitHub).
 */
@CapacitorPlugin(name = "Keep")
public class KeepPlugin extends Plugin {

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences("keep", Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void get(PluginCall call) {
        JSObject r = new JSObject();
        r.put("value", prefs().getString(call.getString("key", ""), null));
        call.resolve(r);
    }

    @PluginMethod
    public void put(PluginCall call) {
        String key = call.getString("key");
        if (key == null) {
            call.reject("no key");
            return;
        }
        JSObject r = new JSObject();
        r.put("ok", prefs().edit().putString(key, call.getString("value")).commit());
        call.resolve(r);
    }

    @PluginMethod
    public void copy(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("not on this Android");
            return;
        }
        try {
            String text = call.getString("text", "");
            String name = call.getString("name", "Rune Warden progress.txt");
            JSObject r = new JSObject();
            r.put("ok", writeShared("copy:" + name, name, "text/plain", Environment.DIRECTORY_DOCUMENTS + "/Rune Warden",
                    MediaStore.Files.getContentUri("external"), text.getBytes(StandardCharsets.UTF_8)));
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    /** Writes a file other apps can see. With a slot it goes over the one it wrote before, as long as that still exists. */
    private boolean writeShared(String slot, String name, String mime, String folder, Uri base, byte[] bytes) throws Exception {
        ContentResolver cr = getContext().getContentResolver();
        String old = slot == null ? null : prefs().getString(slot, null);
        if (old != null) {
            try (OutputStream o = cr.openOutputStream(Uri.parse(old), "wt")) {
                if (o != null) {
                    o.write(bytes);
                    return true;
                }
            } catch (Exception gone) {
                // the player threw it away or moved it: make a new one
            }
        }
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, folder);
        Uri u = cr.insert(base, v);
        if (u == null) return false;
        try (OutputStream o = cr.openOutputStream(u, "wt")) {
            if (o == null) return false;
            o.write(bytes);
        }
        if (slot != null) prefs().edit().putString(slot, u.toString()).commit();
        return true;
    }

    /** The phone's own share sheet: with a file (text or a picture in base64), or with plain text. */
    @PluginMethod
    public void share(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_SEND);
            String name = call.getString("name"), text = call.getString("text", ""), data = call.getString("data");
            if (name != null) {
                File dir = new File(getContext().getCacheDir(), "out");
                if (!dir.exists() && !dir.mkdirs()) throw new Exception("no room");
                File f = new File(dir, new File(name).getName());
                try (FileOutputStream o = new FileOutputStream(f)) {
                    o.write(data != null ? Base64.decode(data, Base64.DEFAULT) : text.getBytes(StandardCharsets.UTF_8));
                }
                Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
                i.setType(data != null ? "image/png" : "text/plain");
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(android.content.ClipData.newRawUri(name, u));
            } else {
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, text);
            }
            getActivity().startActivity(Intent.createChooser(i, call.getString("title", "Rune Warden")));
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    /** Opens a web address in the phone's browser (the newest app on GitHub). */
    @PluginMethod
    public void open(PluginCall call) {
        try {
            Uri u = Uri.parse(call.getString("url", ""));
            if (!"https".equals(u.getScheme())) throw new Exception("only https");
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }
}
