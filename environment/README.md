# Environment

Fresh machine setup, from the package root:

```
cd environment
uv sync --frozen
cd ..
environment/.venv/bin/python -m pytest -q tests
```

uv installs Python 3.13 and the pins in uv.lock (numpy 2.3.5, pytest 8.4.2). No network access is needed after the wheels are fetched, and no credentials are used. The runners also import the shared toolkit (prt.integrity) from ../../toolkit.
