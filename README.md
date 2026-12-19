# Vault Sesh · Liquid Glass

Source-only branch. The working private deployment includes the estate media and personal card library. This repository omits those assets and the private collection manifest. Keep them out of public commits.

Use Node and npm ci, then run bash assemble.sh. Copy three.module.min.js from node_modules/three/build and the Latin standard Bodoni Moda and Latin wght Jost font files from node_modules/@fontsource-variable into dist with their licenses. Restore the private dist/img and dist/media directories, dist/data.js and collection JPEG files from the private Site before serving dist over HTTP. data.js defines cards, photos and loadPhoto(index). Use #flat for the non-WebGL route.

The nine pages are drawn by rooms.js from the estate walkthrough. Company links live in glass.js. No DNS settings or other company websites are managed by this project.
