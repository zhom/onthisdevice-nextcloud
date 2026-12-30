#!/usr/bin/env bash
# Starts Nextcloud in Docker, installs build/onthisdevice.tar.gz as the README says, and adds the
# test files. Prints the address. Usage: test/nextcloud.sh <version> <port>
set -euo pipefail
cd "$(dirname "$0")/.."
version=$1 port=$2 name=onthisdevice-nextcloud-$1
occ() { docker exec -u www-data -e OC_PASS=onthisdevice-test "$name" php occ "$@"; }

docker rm -fv "$name" >/dev/null 2>&1 || true
# The network of the host, because a strict firewall can block the one of Docker. The files are in
# memory, because SQLite reports a locked database on a slow disk.
docker run -d --name "$name" --label fleet=1 --network host --entrypoint sh \
	--tmpfs /var/www/html:exec,mode=0777 \
	-e SQLITE_DATABASE=nextcloud -e NEXTCLOUD_ADMIN_USER=admin -e NEXTCLOUD_ADMIN_PASSWORD=admin \
	"nextcloud:$version-apache" -c "
		sed -i 's/^Listen 80$/Listen 127.0.0.1:$port/' /etc/apache2/ports.conf
		sed -i 's/:80>/:$port>/' /etc/apache2/sites-available/000-default.conf
		exec /entrypoint.sh apache2-foreground" >/dev/null
# The web server starts after the setup, so its answer means that the database is free.
until curl -sf "http://localhost:$port/status.php" | grep -q '"installed":true'; do sleep 1; done

docker exec -i -u www-data "$name" tar -xzf - -C custom_apps <build/onthisdevice.tar.gz
occ app:enable onthisdevice
occ app:disable firstrunwizard
occ user:add --password-from-env --display-name=Anna anna
occ user:setting anna core lang de_DE

# Signs in once, because Nextcloud copies its example files at the first sign-in.
curl -sf -u admin:admin -X PROPFIND "http://localhost:$port/remote.php/dav/files/admin/" >/dev/null
docker exec -u www-data "$name" sh -c 'cd data/admin/files && truncate -s 3G "Too large.mov" && echo plan >"R&D <plan>.txt"'
occ files:scan admin
echo "http://localhost:$port"
