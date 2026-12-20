---
name: roblox-automated-testing
description: Exercise Luau modules, Studio gameplay, server authority and regressions in isolated Roblox tests.
---

# Roblox automated testing

## Workflow

1. Read the project's test instructions. Reproduce the reported failure on a separate local Studio copy with disposable fixtures. Never use production saves, purchases, live accounts or the main place.
2. Use the existing runner first. For synchronous pure logic without a runner, import scripts/checks.luau as a temporary ModuleScript in the test copy. Supply named assertion functions against real code. Cover happy, boundary, invalid and repeated inputs. Capture failures before and after the change.
3. Use Studio Play for input, animation, camera and respawn. Use a local server with two clients for ownership or replication. Compare server state with each client's view. Check phone and desktop controls separately.
4. Reset temporary objects and connections between runs. Report case, mode, expected, observed, evidence and pass/fail/skipped. Never infer a live pass from source review, a mocked result or a connection probe.

## Example

In a local test runner next to the checks and Pricing ModuleScripts, adapt this contract to the project.

```luau
local check = require(script.Parent.checks)
local price = require(script.Parent.Pricing)
check({
    exact = function() assert(price.canBuy(50, 50) == true) end,
    short = function() assert(price.canBuy(49, 50) == false) end,
})
```

For event or asynchronous tests use the project's timeout-aware runner. Do not leave temporary scripts in a release build.
