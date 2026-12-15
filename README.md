# personal-bizFinder-front

Visitor web for the BizFinder lab. Day-to-day work runs here against Compose. The cluster proof is a separate image on the lab's existing minikube.

## Dev server

Copy `.env.example` to `.env.local`. Those values point at Compose: catalog `http://localhost:8000` and Keycloak `http://localhost:8080`.

```powershell
npm install
npm test
npm run dev
```

Open `http://localhost:5173`.

## Cluster image

The image bakes the tunnel catalog and the existing issuer. Build it from this directory:

```powershell
docker build -t bizfinder-web:local .
minikube image load bizfinder-web:local
helm upgrade --install bizfinder-web deploy/helm/bizfinder-web --namespace bizfinder
kubectl rollout restart deployment/bizfinder-web --namespace bizfinder
```

The image tag stays `local`, so Helm alone will not restart pods after a rebuild; the rollout restart picks up the image just loaded into minikube.

Open `http://localhost/` while `minikube tunnel` is running. That origin is a browser secure context, so PKCE (`crypto.subtle`) works for Keycloak sign-in. Removing the web release does not remove the lab:

```powershell
helm uninstall bizfinder-web -n bizfinder
```

`--import-realm` skips a realm that already exists. A running lab has to read client `web`, add redirect `http://localhost/*` and web origin `http://localhost` if they are missing, and write the client back. Leave `http://localhost:5173/*` and `http://localhost:5173` in place. A new cluster imports the edited realm file. The steps are in the lab repo at `specs/009-web-experience/quickstart.md`.
