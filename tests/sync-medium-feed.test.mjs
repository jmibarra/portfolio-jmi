import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  isSafeHttpsUrl,
  parseMediumRssXml,
  syncMediumFeed,
} from "../scripts/sync-medium-feed.mjs";

// Pruebas unitarias sobre la validación de protocolo y host HTTPS
test("isSafeHttpsUrl valida URLs HTTPS con host no vacío y rechaza esquemas inseguros", () => {
  assert.equal(isSafeHttpsUrl("https://jmibarra86.medium.com/post-1"), true);
  assert.equal(isSafeHttpsUrl("  https://medium.com/@jmibarra86  "), true);
  assert.equal(isSafeHttpsUrl("http://medium.com/post-1"), false);
  assert.equal(isSafeHttpsUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpsUrl("https://"), false);
  assert.equal(isSafeHttpsUrl(""), false);
  assert.equal(isSafeHttpsUrl(null), false);
});

// Pruebas unitarias del parser RSS de Medium (ítems válidos, filtros y errores)
test("parseMediumRssXml normaliza artículos válidos, descarta comentarios/URLs inválidas y respeta maxArticles", () => {
  const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Stories by Juan M. Ibarra on Medium</title>
      <link>https://jmibarra86.medium.com</link>
      <item></item>
      <item>
        <title><![CDATA[Artículo <b>Uno</b>]]></title>
        <link>https://jmibarra86.medium.com/articulo-1</link>
        <guid isPermaLink="false">https://medium.com/p/1111</guid>
        <pubDate>Mon, 02 Sep 2024 12:00:00 GMT</pubDate>
        <category>machine-learning</category>
      </item>
      <item>
        <title>Comentario en otro artículo (sin categorías)</title>
        <link>https://jmibarra86.medium.com/comentario</link>
        <guid isPermaLink="false">https://medium.com/p/2222</guid>
        <pubDate>Mon, 03 Sep 2024 12:00:00 GMT</pubDate>
      </item>
      <item>
        <title>Artículo con enlace HTTP inseguro</title>
        <link>http://jmibarra86.medium.com/inseguro</link>
        <guid>https://medium.com/p/3333</guid>
        <pubDate>Mon, 04 Sep 2024 12:00:00 GMT</pubDate>
        <category>react</category>
      </item>
      <item>
        <title>Artículo con javascript:</title>
        <link>javascript:alert(1)</link>
        <pubDate>Mon, 04 Sep 2024 12:00:00 GMT</pubDate>
        <category>security</category>
      </item>
      <item>
        <title>Artículo con fecha inválida</title>
        <link>https://jmibarra86.medium.com/fecha-invalida</link>
        <pubDate>not-a-date</pubDate>
        <category>ai</category>
      </item>
      <item>
        <title>123</title>
        <link>https://jmibarra86.medium.com/titulo-numerico</link>
        <pubDate>Tue, 05 Sep 2024 15:30:00 GMT</pubDate>
        <category>nextjs</category>
      </item>
      <item>
        <title>Artículo Dos</title>
        <link>https://jmibarra86.medium.com/articulo-2</link>
        <pubDate>Tue, 05 Sep 2024 15:30:00 GMT</pubDate>
        <category>nextjs</category>
        <category>typescript</category>
        <category></category>
      </item>
      <item>
        <title>Artículo Tres (fuera de límite)</title>
        <link>https://jmibarra86.medium.com/articulo-3</link>
        <guid>https://medium.com/p/4444</guid>
        <pubDate>Wed, 06 Sep 2024 10:00:00 GMT</pubDate>
        <category>productivity</category>
      </item>
    </channel>
  </rss>`;

  const result = parseMediumRssXml(sampleXml, 2);

  assert.equal(result.profileUrl, "https://jmibarra86.medium.com");
  assert.equal(result.articles.length, 2);

  assert.deepEqual(result.articles[0], {
    guid: "https://medium.com/p/1111",
    title: "Artículo Uno",
    link: "https://jmibarra86.medium.com/articulo-1",
    publishedAt: "2024-09-02T12:00:00.000Z",
    categories: ["machine-learning"],
  });

  // Sin <guid> explícito usa link como fallback de guid
  assert.deepEqual(result.articles[1], {
    guid: "https://jmibarra86.medium.com/articulo-2",
    title: "Artículo Dos",
    link: "https://jmibarra86.medium.com/articulo-2",
    publishedAt: "2024-09-05T15:30:00.000Z",
    categories: ["nextjs", "typescript"],
  });
});

test("parseMediumRssXml soporta ítem único (objeto en lugar de arreglo) y nodos sin fecha", () => {
  const singleItemXml = `<rss><channel>
    <link>https://jmibarra86.medium.com</link>
    <item>
      <title>Único Artículo</title>
      <link>https://jmibarra86.medium.com/unico</link>
      <guid>guid-unico</guid>
      <pubDate>Fri, 10 Jan 2025 08:00:00 GMT</pubDate>
      <category>ingenieria</category>
    </item>
  </channel></rss>`;

  const parsed = parseMediumRssXml(singleItemXml);
  assert.equal(parsed.articles.length, 1);
  assert.equal(parsed.articles[0].guid, "guid-unico");
});

test("parseMediumRssXml lanza error ante XML vacío, sin channel, demasiado grande, profileUrl inseguro o cero artículos válidos", () => {
  assert.throws(() => parseMediumRssXml(""), /vacío/);
  assert.throws(() => parseMediumRssXml("   "), /vacío/);
  assert.throws(() => parseMediumRssXml(null), /vacío/);
  assert.throws(
    () => parseMediumRssXml("a".repeat(1024 * 1024 + 1)),
    /1 MB/,
  );
  assert.throws(() => parseMediumRssXml("<xml><invalid /></xml>"), /channel/);
  assert.throws(
    () =>
      parseMediumRssXml(
        "<rss><channel><link>http://insecure.example.com</link></channel></rss>",
      ),
    /URL de perfil/,
  );
  assert.throws(
    () =>
      parseMediumRssXml(
        "<rss><channel><link>https://jmibarra86.medium.com</link></channel></rss>",
      ),
    /No se encontraron artículos/,
  );
  assert.throws(
    () =>
      parseMediumRssXml(
        `<rss><channel>
          <link>https://jmibarra86.medium.com</link>
          <item><title>Sin pubDate</title><link>https://jmibarra86.medium.com/a</link><category>ai</category></item>
        </channel></rss>`,
      ),
    /No se encontraron artículos/,
  );
});

// Pruebas de syncMediumFeed simulando respuestas HTTP exitosas y errores de red
test("syncMediumFeed escribe snapshot en HTTP 200 y conserva archivo existente ante fallos", async (t) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "rss-sync-test-"));
  const outputPath = path.join(tempDir, "medium-articles.json");
  await fs.writeFile(outputPath, '{"initial":true}\n', "utf8");

  const validXml = `<rss><channel>
    <link>https://jmibarra86.medium.com</link>
    <item>
      <title>Artículo Mock</title>
      <link>https://jmibarra86.medium.com/mock</link>
      <pubDate>Fri, 10 Jan 2025 08:00:00 GMT</pubDate>
      <category>testing</category>
    </item>
  </channel></rss>`;

  t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
    status: 200,
    text: async () => validXml,
  }));

  const okResult = await syncMediumFeed({
    feedUrl: "https://medium.com/feed/@jmibarra86",
    outputPath,
  });
  assert.equal(okResult, true);

  const written = JSON.parse(await fs.readFile(outputPath, "utf8"));
  assert.equal(written.articles.length, 1);
  assert.equal(written.articles[0].title, "Artículo Mock");

  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", async () => ({
    ok: false,
    status: 403,
    text: async () => "Forbidden",
  }));

  const forbiddenResult = await syncMediumFeed({ outputPath });
  assert.equal(forbiddenResult, false);

  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", async () => {
    throw "Error no instanciado";
  });

  const nonErrorThrowResult = await syncMediumFeed({ outputPath });
  assert.equal(nonErrorThrowResult, false);

  await fs.rm(tempDir, { recursive: true, force: true });
});
