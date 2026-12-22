package io.github.hiagomoreno28.flashcards;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
import java.nio.charset.StandardCharsets;

/** Entrega ao app escolhido em Compartilhar o único arquivo exportado, só para leitura. */
public class Arquivos extends ContentProvider {
  static File pasta(Context c) { return new File(c.getCacheDir(), "exportado"); }

  static Uri guarda(Context c, String nome, String texto) throws IOException {
    nome = nome.replaceAll("[^\\w.-]", "_");
    File p = pasta(c);
    p.mkdirs();
    for (File f : p.listFiles()) f.delete();
    try (FileOutputStream o = new FileOutputStream(new File(p, nome))) { o.write(texto.getBytes(StandardCharsets.UTF_8)); }
    return Uri.parse("content://" + c.getPackageName() + ".arquivos/" + nome);
  }

  File acha(Uri u) throws FileNotFoundException {
    String n = u.getLastPathSegment();
    File f = new File(pasta(getContext()), n == null ? "" : new File(n).getName());
    if (!f.isFile()) throw new FileNotFoundException();
    return f;
  }

  @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
    return ParcelFileDescriptor.open(acha(u), ParcelFileDescriptor.MODE_READ_ONLY);
  }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    MatrixCursor c = new MatrixCursor(new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
    try { File f = acha(u); c.addRow(new Object[] {f.getName(), f.length()}); } catch (FileNotFoundException e) { /* vazio */ }
    return c;
  }
  @Override public String getType(Uri u) { return "text/plain"; }
  @Override public boolean onCreate() { return true; }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
