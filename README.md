# Open in onthisdevice, for Nextcloud

A Nextcloud app that adds "Open in onthisdevice" to the menu of each file, and to the actions for several selected files. It opens [onthisdevice.com](https://onthisdevice.com) in a new tab with those files. The page lists the tools that take them, for example to compress, merge or sign a PDF, redact a document or convert an image.

Your browser downloads the files from your Nextcloud and hands them to the new tab. The tools run in that tab, so no file goes to a server of onthisdevice.com. You download the result from the tab, and the app changes nothing in your Nextcloud.

## Install

Requires Nextcloud 33, 34 or 35. The app is not in the Nextcloud app store, so an administrator installs it on the server:

```sh
cd /var/www/nextcloud/apps
curl -L https://github.com/zhom/onthisdevice-nextcloud/releases/latest/download/onthisdevice.tar.gz | sudo -u www-data tar -xz
sudo -u www-data php ../occ app:enable onthisdevice
```

In the official Docker image, where `nextcloud` is the name of the container:

```sh
curl -L https://github.com/zhom/onthisdevice-nextcloud/releases/latest/download/onthisdevice.tar.gz | docker exec -i -u www-data nextcloud tar -xz -C custom_apps
docker exec -u www-data nextcloud php occ app:enable onthisdevice
```

There are no settings. Nextcloud does not tell you about updates of an app that is not from the store. To update, delete the folder `onthisdevice`, repeat the first two lines and run `occ upgrade`.

## Limits

- 2 GB at a time. Many tools of the site have a lower limit, which they show.
- The new tab shows the home page of the site until your browser has downloaded the files.
- Folders do not have the action. Neither do files in the trash, files that someone shared without the permission to download, and public share pages.
- The browser must allow pop-ups for your Nextcloud.
- A proxy that adds the header `Cross-Origin-Opener-Policy: same-origin` to Nextcloud cuts the link between the two tabs. The app then says that the tab closed.

The app is in English, Spanish, Brazilian Portuguese, French, German, Russian, Arabic, Hindi, Indonesian, Japanese and simplified Chinese.

## Develop

[CONTRIBUTING.md](CONTRIBUTING.md) has the commands. Report a security problem to contact@onthisdevice.com, as [SECURITY.md](SECURITY.md) says. To hand files to the site from your own web app, read [Open files](https://onthisdevice.com/integrations/open-files).

## Star History

<a href="https://gitdebt.com/zhom/onthisdevice-nextcloud?ref=readme">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.gitdebt.com/api/repos/zhom/onthisdevice-nextcloud/chart.svg?theme=dark&animate=1" />
    <img alt="Cumulative GitHub stars for zhom/onthisdevice-nextcloud over time" src="https://api.gitdebt.com/api/repos/zhom/onthisdevice-nextcloud/chart.svg?theme=light&animate=1" />
  </picture>
</a>

## Contributors

<a href="https://gitdebt.com/zhom/onthisdevice-nextcloud?ref=readme">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.gitdebt.com/api/repos/zhom/onthisdevice-nextcloud/stats/contributors.svg?theme=dark&animate=1" />
    <img alt="Everyone who has landed commits in zhom/onthisdevice-nextcloud, ranked by commit count" src="https://api.gitdebt.com/api/repos/zhom/onthisdevice-nextcloud/stats/contributors.svg?theme=light&animate=1" />
  </picture>
</a>

## License

[AGPL-3.0-or-later](LICENSE). Copyright 2026 Internet Technology Services LLC.
