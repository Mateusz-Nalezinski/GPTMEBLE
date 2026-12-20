const major = Number(process.versions.node.split(".")[0]);

if (major !== 24) {
  console.error(
    `GPTMEBLE tests and builds require Node 24 (found ${process.versions.node}). Use the repository .nvmrc version and rerun the command.`,
  );
  process.exitCode = 1;
}
