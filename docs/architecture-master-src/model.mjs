export const W = 1240;
export const H = 912;

export const regions = [
  { id: 'people', x: 4, y: 36, w: 152, h: 560, label: 'People and apps' },
  { id: 'edge', x: 172, y: 36, w: 176, h: 560, label: 'Production edge' },
  { id: 'node', x: 364, y: 36, w: 576, h: 560, label: 'Production k3s cluster · katalogos workloads (D-STGMEM-2)' },
  { id: 'outside', x: 964, y: 36, w: 272, h: 560, label: 'Shared and outside services' },
  { id: 'build', x: 4, y: 620, w: 344, h: 288, label: 'Build and release' },
  { id: 'later', x: 364, y: 620, w: 872, h: 288, label: 'Not yet built or not written down', later: true },
];

export const nodes = [
  { id: 'guest', shape: 'actor', x: 24, y: 72, w: 124, h: 64, t: 'Guest', s: ['opens a menu link', 'or a custom domain'] },
  { id: 'owner', shape: 'actor', x: 24, y: 192, w: 124, h: 64, t: 'Menu owner', s: ['signs in, edits', 'menus'] },
  { id: 'client', shape: 'actor', x: 24, y: 312, w: 124, h: 64, t: 'API client', s: ['calls katalogos-api', 'with a token'] },
  { id: 'operator', shape: 'actor', x: 24, y: 432, w: 124, h: 64, t: 'Platform operator', s: ['admin over an SSH', 'tunnel, deploys'] },
  { id: 'ingress', x: 188, y: 88, w: 144, h: 80, t: 'Traefik + TLS', s: ['katalogos.dloizides,', 'katalogos-api,', 'custom domains'] },
  { id: 'proxy', x: 188, y: 248, w: 144, h: 64, t: 'Prod proxy', s: ['selector-less Service', 'to staging'] },
  { id: 'loopback', x: 188, y: 408, w: 144, h: 64, t: 'Admin host', s: ['loopback-only', 'ipAllowList'] },
  { id: 'web', x: 384, y: 72, w: 152, h: 64, t: 'katalogos-web', s: ['Expo web SPA', 'served by nginx'] },
  { id: 'bff', x: 384, y: 184, w: 152, h: 64, t: 'bff-katalogos', s: ['cookie session,', 'proxies / and API'] },
  { id: 'admin', x: 384, y: 296, w: 152, h: 64, t: 'bff-katalogos-admin', s: ['same SPA,', 'platform realm'] },
  { id: 'redis', x: 384, y: 408, w: 152, h: 64, t: 'Redis', s: ['BFF token vault'] },
  { id: 'api', x: 584, y: 72, w: 160, h: 136, t: 'onlinemenu-api', s: ['.NET API, shared:', 'menus, items,', 'custom domains'] },
  { id: 'tenant', x: 584, y: 248, w: 160, h: 64, t: 'tenant-api', s: ['tenants, users,', 'passkeys'] },
  { id: 'domains', x: 584, y: 352, w: 160, h: 64, t: 'Per-host Ingress', s: ['made by the API,', 'namespace-scoped RBAC'] },
  { id: 'db', x: 788, y: 72, w: 136, h: 64, t: 'saas-db', s: ['shared Postgres,', 'onlinemenu schema'] },
  { id: 'secret', x: 788, y: 200, w: 136, h: 64, t: 'BFF client secrets', s: ['k8s Secrets'] },
  { id: 'keycloak', x: 984, y: 88, w: 232, h: 64, t: 'Keycloak', s: ['shared sign-in, on staging', 'behind the prod proxy'] },
  { id: 'acme', x: 984, y: 344, w: 232, h: 64, t: "Let's Encrypt", s: ['HTTP-01 cert', 'per host'] },
  { id: 'repo', x: 24, y: 672, w: 128, h: 64, t: 'katalogos-web repo', s: ['GitHub, public,', 'push to main'] },
  { id: 'box', x: 196, y: 672, w: 136, h: 64, t: 'Deploy box', s: ['manage.sh builds', 'the images'] },
  { id: 'registry', x: 24, y: 776, w: 128, h: 64, t: 'Image registry', s: ['digest-pinned', 'images'] },
  { id: 'lock', x: 196, y: 776, w: 136, h: 64, t: 'release.lock.json', s: ['what runs,', 'redeploy from lock'] },
  { id: 'failover', x: 384, y: 672, w: 200, h: 64, t: 'Second node, failover', s: ['not written down'], later: true },
  { id: 'backup', x: 624, y: 672, w: 200, h: 64, t: 'Database backup plan', s: ['not written down', 'for this product'], later: true },
];

export const flows = [
  { id: 'A', name: 'Owner signs in and edits a menu', dash: '', steps: [
    ['owner', 'ingress', 'Opens katalogos.dloizides.com'],
    ['ingress', 'bff', 'Every / request goes to the BFF'],
    ['bff', 'web', 'Serves the SPA from nginx'],
    ['bff', 'proxy', 'Sign-in request to the shared Keycloak'],
    ['proxy', 'keycloak', 'WireGuard hop to staging'],
    ['bff', 'redis', 'Tokens stay server-side'],
    ['bff', 'secret', 'Reads its client secret'],
    ['bff', 'tenant', 'Passkey credential store'],
    ['bff', 'api', 'Menu calls with the user token'],
    ['api', 'db', 'Reads and writes menus'],
  ] },
  { id: 'B', name: 'Guest opens a menu', dash: '2 4', steps: [
    ['guest', 'ingress', 'Menu link or a verified custom domain'],
    ['ingress', 'bff', 'Host-routed passthrough to the BFF'],
    ['bff', 'web', 'The SPA resolves the menu from the host'],
    ['bff', 'api', 'Reads the published menu'],
  ] },
  { id: 'C', name: 'Custom domain', dash: '12 4 2 4', steps: [
    ['api', 'domains', 'Creates the Ingress once the domain is verified'],
    ['domains', 'ingress', 'Routes the custom host to bff-katalogos'],
    ['ingress', 'acme', 'cert-manager issues the host certificate'],
  ] },
  { id: 'D', name: 'Platform admin and direct API', dash: '8 5', steps: [
    ['operator', 'loopback', 'SSH tunnel to the admin host'],
    ['loopback', 'admin', 'Only loopback traffic is let in'],
    ['admin', 'proxy', 'Signs in on the platform realm'],
    ['admin', 'tenant', 'Tenant admin calls'],
    ['client', 'ingress', 'Calls katalogos-api.dloizides.com'],
    ['ingress', 'api', 'Routes to onlinemenu-api'],
  ] },
  { id: 'E', name: 'Release', dash: '14 3 3 3 3 3', steps: [
    ['repo', 'box', 'Main is the source'],
    ['box', 'registry', 'Builds and pushes images by digest'],
    ['box', 'lock', 'Records what runs'],
    ['operator', 'box', 'deploy-from-box.sh <service>'],
    ['registry', 'web', 'Production pulls the pinned digest'],
    ['web', 'failover', 'One node today'],
    ['db', 'backup', 'No backup plan written for this product'],
  ] },
];

export const page = {
  title: 'Katalogos master architecture',
  kicker: 'DOCS-INDEX-3 · master diagram',
  heading: 'Katalogos menus: every region, service and flow',
  lede: 'The intended production set-up, as decided in D-STGMEM-2 "One instance of each app, on prod OR staging": katalogos-web, bff-katalogos, the loopback-only bff-katalogos-admin and the shared onlinemenu-api run on the production k3s cluster, with tenant-api and the shared saas-db beside them. The shared Keycloak runs on staging and is reached through a selector-less production proxy over WireGuard. Pick a flow to see only its arrows. Sources: personalServerNotes/k8s/katalogos manifests, personalServerNotes/docs/hosting-topology.md, release.lock.json.',
  svgTitle: 'Katalogos architecture: production edge, production workloads, shared services and five numbered flows',
  foot: 'Dashed boxes are not written down yet: a second node for failover and a database backup plan for this product.',
  storageKey: 'katalogos-master-anim',
};

export const theme = {
  light: { accent: '#9a4a12', 'accent-soft': '#f4e4d6', focus: '#9a4a12' },
  dark: { accent: '#f0a467', 'accent-soft': '#2a1a0e', focus: '#f0a467' },
};

export const routing = { seed: 42 };
