---
title: satisfies checks the shape; as just trusts you
date: 2026-11-18
kind: note
draft: true
---

`as` is an assertion: the compiler takes your word for it. `satisfies` (TypeScript 4.9 and later) checks the value against the type and keeps the type it inferred.

```ts title="route.ts"
type Route = { path: string; auth: boolean }

// compiles, even though auth is missing
const a = { path: '/orders' } as Route

// error: property 'auth' is missing
const b = { path: '/orders' } satisfies Route
```

```mermaid
flowchart TD
  value["{ path: '/orders' }"] --> as["as Route"]
  value --> sat["satisfies Route"]
  as --> trusted["Compiles, auth still missing"]
  sat --> check{"Matches Route?"}
  check -- yes --> keep["Keeps the inferred type"]
  check -- no --> error["Compile error"]
  class keep accent
```

Reach for `satisfies` on config objects and lookup tables. Keep `as` for the rare case where you know more than the compiler, such as narrowing a parsed JSON value you have already validated.
