import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { XMLParser } from "fast-xml-parser";

const MEDIUM_FEED_URL = "https://medium.com/feed/@jmibarra86";
const OUTPUT_SNAPSHOT_PATH = path.resolve(
  import.meta.dirname,
  "../src/data/medium-articles.json",
);
const MAX_XML_BYTES = 1024 * 1024;
const FETCH_TIMEOUT_MS = 10_000;

// Valida que una URL utilice estrictamente protocolo HTTPS y tenga un host válido
export function isSafeHttpsUrl(candidateUrl) {
  if (typeof candidateUrl !== "string" || candidateUrl.trim().length === 0) {
    return false;
  }

  try {
    const parsedUrl = new URL(candidateUrl.trim());
    return parsedUrl.protocol === "https:" && Boolean(parsedUrl.hostname);
  } catch {
    return false;
  }
}

// Limpia etiquetas HTML residuales y espacios redundantes para obtener texto plano seguro
function normalizePlainText(rawValue) {
  if (typeof rawValue !== "string") {
    return "";
  }
  return rawValue.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

// Normaliza el campo <category> que puede venir como string único, arreglo o ausente
function normalizeCategories(rawCategories) {
  const list = Array.isArray(rawCategories)
    ? rawCategories
    : rawCategories
      ? [rawCategories]
      : [];

  return list
    .map((entry) => normalizePlainText(String(entry)))
    .filter((entry) => entry.length > 0);
}

// Parsea el XML del feed RSS de Medium, filtra comentarios sin categorías y valida URLs
export function parseMediumRssXml(xmlContent, maxArticles = 10) {
  if (typeof xmlContent !== "string" || xmlContent.trim().length === 0) {
    throw new Error("El contenido XML del feed RSS está vacío.");
  }

  if (Buffer.byteLength(xmlContent, "utf8") > MAX_XML_BYTES) {
    throw new Error("El payload XML excede el límite permitido de 1 MB.");
  }

  // Ignoramos atributos para que nodos como <guid isPermaLink="false"> devuelvan texto plano
  const parser = new XMLParser({
    ignoreAttributes: true,
    processEntities: false,
    trimValues: true,
  });

  const parsedFeed = parser.parse(xmlContent);
  const channel = parsedFeed?.rss?.channel;

  if (!channel || typeof channel !== "object") {
    throw new Error("Estructura RSS inválida: falta el nodo channel.");
  }

  const profileUrl =
    typeof channel.link === "string" ? channel.link.trim() : "";
  if (!isSafeHttpsUrl(profileUrl)) {
    throw new Error("URL de perfil inválida o insegura en el canal RSS.");
  }

  const rawItems = Array.isArray(channel.item)
    ? channel.item
    : channel.item
      ? [channel.item]
      : [];

  const articles = [];

  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== "object") {
      continue;
    }

    const title = normalizePlainText(rawItem.title);
    const link = typeof rawItem.link === "string" ? rawItem.link.trim() : "";
    const categories = normalizeCategories(rawItem.category);
    const parsedDate = Date.parse(String(rawItem.pubDate ?? ""));

    // Descarta respuestas/comentarios de Medium (sin <category>) o ítems con URL/fecha inválida
    if (
      title.length === 0 ||
      !isSafeHttpsUrl(link) ||
      categories.length === 0 ||
      Number.isNaN(parsedDate)
    ) {
      continue;
    }

    const rawGuid =
      typeof rawItem.guid === "string" ? rawItem.guid.trim() : "";
    const guid = rawGuid.length > 0 ? rawGuid : link;

    articles.push({
      guid,
      title,
      link,
      publishedAt: new Date(parsedDate).toISOString(),
      categories,
    });

    if (articles.length >= maxArticles) {
      break;
    }
  }

  if (articles.length === 0) {
    throw new Error(
      "No se encontraron artículos válidos con categorías y enlace HTTPS.",
    );
  }

  return {
    profileUrl,
    articles,
  };
}

// Descarga el feed RSS de Medium y actualiza el snapshot JSON sin fallar en caso de error
export async function syncMediumFeed({
  feedUrl = MEDIUM_FEED_URL,
  outputPath = OUTPUT_SNAPSHOT_PATH,
} = {}) {
  try {
    const response = await fetch(feedUrl, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} al consultar ${feedUrl}`);
    }

    const xmlText = await response.text();
    const { profileUrl, articles } = parseMediumRssXml(xmlText, 10);

    const snapshot = {
      fetchedAt: new Date().toISOString(),
      profileUrl,
      articles,
    };

    await fs.writeFile(
      outputPath,
      `${JSON.stringify(snapshot, null, 2)}\n`,
      "utf8",
    );

    console.log(
      `Sincronización completada: ${articles.length} artículos guardados en ${outputPath}`,
    );
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `[sync:articles] Advertencia: se conserva el snapshot existente (${message}).`,
    );
    return false;
  }
}

// Ejecuta la sincronización solo cuando el archivo se invoca directamente como script CLI
const isDirectExecution =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  await syncMediumFeed();
}
