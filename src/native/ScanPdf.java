package com.astronovapro.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

@CapacitorPlugin(name="ScanPdf")
public class ScanPdf extends Plugin {
    private static final String TYPE = "application/pdf";

    @PluginMethod
    public void save(PluginCall call) {
        String content = call.getString("content");
        if (content == null || !content.startsWith("JVBERi0")) {
            call.reject("PDF verisi geçersiz");
            return;
        }
        String name = call.getString("filename", "Toplu-Tarama.pdf");
        if (name.contains("/") || name.contains("\\") || !name.endsWith(".pdf")) {
            call.reject("PDF dosya adı geçersiz");
            return;
        }
        if (Build.VERSION.SDK_INT >= 29 && !Boolean.TRUE.equals(call.getBoolean("chooseFolder"))) {
            getBridge().execute(() -> saveDownload(call, name));
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(TYPE)
            .putExtra(Intent.EXTRA_TITLE, name);
        try {
            startActivityForResult(call, intent, "writeReport");
        } catch (Exception e) {
            call.reject("Dosya seçici açılamadı", e);
        }
    }

    @android.annotation.TargetApi(29)
    private void saveDownload(PluginCall call, String name) {
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues fields = new ContentValues();
        fields.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
        fields.put(MediaStore.MediaColumns.MIME_TYPE, TYPE);
        fields.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Astro Nova Pro");
        fields.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri uri = null;
        try {
            uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, fields);
            if (uri == null) throw new IOException("Yeni dosya oluşturulamadı");
            int size = writeVerified(resolver, uri, call);
            fields.clear();
            fields.put(MediaStore.MediaColumns.IS_PENDING, 0);
            if (resolver.update(uri, fields, null, null) != 1) throw new IOException("Kayıt tamamlanamadı");
            call.resolve(result(resolver, uri, size, "İndirilenler / Astro Nova Pro"));
        } catch (Exception e) {
            if (uri != null) {
                try { resolver.delete(uri, null, null); } catch (Exception ignored) {}
            }
            call.reject("İndirilenler klasörüne kaydedilemedi. Farklı bir konum seçin.", "CHOOSE_FOLDER", e);
        }
    }

    private int writeVerified(ContentResolver resolver, Uri uri, PluginCall call) throws IOException {
        byte[] bytes = Base64.decode(call.getString("content"), Base64.DEFAULT);
        try (OutputStream out = resolver.openOutputStream(uri, "w")) {
            if (out == null) throw new IOException("Dosya açılamadı");
            out.write(bytes);
            out.flush();
        }
        try (InputStream in = resolver.openInputStream(uri)) {
            if (in == null) throw new IOException("Dosya okunamadı");
            byte[] buffer = new byte[16384];
            int n, offset = 0;
            while ((n = in.read(buffer)) != -1) {
                if (offset + n > bytes.length) throw new IOException("Dosya boyutu hatalı");
                for (int i = 0; i < n; ++i) {
                    if (buffer[i] != bytes[offset++]) throw new IOException("Dosya içeriği hatalı");
                }
            }
            if (offset != bytes.length) throw new IOException("Dosya eksik");
        }
        return bytes.length;
    }

    private JSObject result(ContentResolver resolver, Uri uri, int size, String folder) {
        String name = "PDF";
        String col = android.provider.OpenableColumns.DISPLAY_NAME;
        try (android.database.Cursor cursor = resolver.query(uri, new String[]{col}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) name = cursor.getString(0);
        } catch (Exception ignored) {}
        return new JSObject().put("folder", folder).put("name", name).put("bytes", size);
    }

    @ActivityCallback
    private void writeReport(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            call.reject("Kaydetme iptal edildi");
            return;
        }
        getBridge().execute(() -> {
            try {
                ContentResolver resolver = getContext().getContentResolver();
                int size = writeVerified(resolver, uri, call);
                call.resolve(result(resolver, uri, size, "Seçilen klasör"));
            } catch (Exception e) {
                call.reject("PDF kaydı doğrulanamadı. Dosyalar uygulamasını kontrol edin.", e);
            }
        });
    }
}
