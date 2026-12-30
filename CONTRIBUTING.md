# Contributing

A bug in a tool belongs in [zhom/onthisdevice](https://github.com/zhom/onthisdevice/issues). This repo holds only the Nextcloud app.

Requires Node 24, Docker, PHP and Composer.

```sh
npm ci
npm run lint
composer install && composer lint
npm run pack                    # makes build/onthisdevice.tar.gz
test/nextcloud.sh 35 8035       # starts Nextcloud 35 with the app, admin / admin
npx playwright install chromium
npm test
docker rm -fv onthisdevice-nextcloud-35
```

A text of the app is in `src/` in English and in each file of `l10n/`. The build fails when a language misses one.

Tick the box for the [Contributor License Agreement](CONTRIBUTOR_LICENSE_AGREEMENT.md) in the pull request.
