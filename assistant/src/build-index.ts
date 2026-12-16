import { loadConfig } from "./config.js";
import { loadOrBuildKnowledgeIndex } from "./indexer.js";

function main(): void {
  const config = loadConfig();
  const index = loadOrBuildKnowledgeIndex({
    docsDir: config.docsDir,
    landingFactsPath: config.landingFactsPath,
    indexCachePath: config.indexCachePath,
    forceRebuild: true,
  });

  console.log(
    JSON.stringify(
      {
        status: "ok",
        docsDir: config.docsDir,
        indexCachePath: config.indexCachePath,
        docsPagesCount: index.docsPagesCount,
        chunksCount: index.chunksCount,
        validUrlsCount: index.validUrls.length,
        builtAt: index.builtAt,
      },
      null,
      2,
    ),
  );
}

main();
