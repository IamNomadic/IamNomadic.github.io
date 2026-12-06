# IamNomadic.github.io
MadSandGames website

The ChunkLands and PermaFrost play pages expect their web builds at `chunklands-web/index.html` and `permafrost-web/index.html`, with each build's assets alongside its index.

The YouTube page reads `latest-video.json`, updated daily from the channel's YouTube feed by the **Update latest YouTube video** GitHub Actions workflow. The workflow can also be run manually, or the file refreshed locally with `python scripts/update-latest-video.py`. The workflow needs Actions enabled and permission to write repository contents.
