# Frontier Aerospace 1.0.0
Run a launch company through its first profitable lunar cargo delivery. This static game uses plain JavaScript, CSS, SVG and IndexedDB.

## Run
Use Node 24. Run `node build.cjs` then `node serve.cjs`. Open http://127.0.0.1:4178/frontier-aerospace/ and choose New company. Alternatively open the generated Frontier.html directly for standalone play. Installation requires HTTPS or localhost. In Chrome use Install, or in Safari use Share → Add to Home Screen. Load once online before going offline. Close all game tabs for a cached update to activate. Saves are per browser and origin. Use Settings → Export JSON before moving devices or switching from file to web.

## First flights
Accept University experiment and approve the plan. Next event advances to launch. Let recovered vehicles refit. Queue Digital guidance, Satellite deployment systems and Booster recovery. Commission Small Lift, manufacture it and accept orbital contracts. Increase Headquarters to L2 for automatic bidding. Keep cash above your reserve.

## Checks
Run node test.cjs, node build.cjs and node ui-test.cjs. Install TypeScript locally with npm install --no-save typescript@5.9.3 then node check.cjs, or point TYPESCRIPT_PATH at typescript.js.

## Hosting
Keep the source private. Once the account supports private Pages, select GitHub Actions in Settings → Pages. Run the Frontier workflow manually. Set the Actions variable PAGES_ENABLED to true for future automatic deploys. Only dist is deployed. The client code served by a public site is visible to visitors. No server secrets are used.