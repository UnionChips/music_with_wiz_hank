# Mojo integration

There is no Mojo kernel to install for the current studio.

Lesson audio is the JavaScript synth in `backend/src/services/mojoKernelWrapper.js`. The tutor is Modular Cloud (`AI_PROVIDER=modular_cloud`), with an optional self-hosted MAX chat server described in [MAX_SETUP.md](MAX_SETUP.md).

Do not install Mojo or pull `modular/max-amd` to make lessons play. `docker compose up --build` is enough, after `MODULAR_API_KEY` is set in `.env`.
