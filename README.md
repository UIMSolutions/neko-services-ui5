# neko-services-ui5

## Event Mesh

First application extracted from [Neko Services](https://github.com/UIMSolutions/neko-services/tree/6deea0e95593f44c40f67c1c6a8c643d14b2917f/events/frontend). The original Event Mesh application remains in place. Its uim.eventmesh namespace and /odata/v4/event-mesh/ contract are preserved. UI5 now loads locally. The destination must support OData V4 metadata and multipart batch requests. Verify per-user authorization for publish, consume and queue administration in an isolated tenant before rollout. Other service frontends have not been migrated.

## Development

Use Node.js 24. Run `npm ci`, `npm test`, then `npm run build`. The output under `cf/dist` includes the OpenUI5 runtime and theme. The initial build requires registry access or a populated cache. Keep dependency updates and offline runtime distribution under review.

`npm start` serves the UI on localhost for development. It does not proxy API calls. For integration tests serve the built directory at the origin root behind an authenticated reverse proxy with the routes in [xs-app.json](cf/xs-app.json). The backend owns tenant isolation, permissions and business rules.

## Cloud Foundry staging

This project uses a standalone SAP application router. It is not a managed Work Zone deployment. Review route names and availability of Node 24 in the target space. Provision XSUAA (application plan, [security descriptor](xs-security.json)) as `neko-services-ui5-auth` and a destination service as `neko-services-ui5-destination`. Configure an HTTPS destination named `neko-services` with the appropriate identity mapping. Keep credentials outside Git.

After building, review [manifest.yml](manifest.yml) before running `cf push -f manifest.yml` in an authorized test space. The manifest stages only the cf directory. Test unauthenticated access, denied permissions, expired sessions and tenant separation against a real backend before release. CI builds and validates configuration without deploying.

