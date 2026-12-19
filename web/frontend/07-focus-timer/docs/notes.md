# Notes

- The timer stores an end timestamp (`Date.now() + remaining`) and derives the remaining seconds from it on each tick. This keeps it accurate even when the tab is throttled.
- `onComplete` is held in a ref so the interval effect does not restart on every render.
- Daily stats are keyed by local date (`YYYY-MM-DD`) and reset automatically when the day changes.
- Progress, formatted time, and the "long break due" indicator are derived during render rather than stored as separate state.
