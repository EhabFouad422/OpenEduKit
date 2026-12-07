# Lesson format
A lesson is a JSON object with `locale` (`ar` or `en`) and a non-empty `questions` array. Each question has a unique nonblank string `id`, nonblank `prompt`, at least two distinct nonblank string `options`, and zero-based integer `answer` within the options array. The engine returns question copies without the answer field. This is client-side practice, not a secure examination system.

Tracing takes arrays of [x,y] points in [0,1], with two or more points each. `tolerance` defaults to 0.12 and `samples` to 32. At least 80% of resampled points must match within tolerance. It is direction-sensitive and does not support multiple strokes yet.
