# Laporan Chaos Swarm — 20261226_233424
- **Bot Paralel:** 120 | **Durasi:** 181.5 detik
- **Total Request:** 120,772 | **Rata-rata RPS:** 665.5

## Distribusi Status HTTP
- `HTTP_0`: 60
- `HTTP_200`: 13,949
- `HTTP_400`: 25,152
- `HTTP_401`: 13,535
- `HTTP_422`: 26,559
- `HTTP_429`: 41,517

## Temuan Anomali Unik (6)
### [NETWORK_OR_TIMEOUT] `POST /api/auth/login` -> HTTP `0` (28x)
- **Sampel Bot:** #34 (`BRUTE_FORCE`)
- **Cuplikan Respons:** `timed out`

### [NETWORK_OR_TIMEOUT] `POST /api/interop/license/verify` -> HTTP `0` (16x)
- **Sampel Bot:** #38 (`ORDER_OUT_OF_ORDER`)
- **Cuplikan Respons:** `timed out`

### [NETWORK_OR_TIMEOUT] `POST /api/admin/periods` -> HTTP `0` (6x)
- **Sampel Bot:** #11 (`SKOLA_OPERATOR_WRITE`)
- **Cuplikan Respons:** `timed out`

### [NETWORK_OR_TIMEOUT] `GET /api/interop/license/status` -> HTTP `0` (5x)
- **Sampel Bot:** #71 (`SKOLA_OPERATOR_WRITE`)
- **Cuplikan Respons:** `timed out`

### [NETWORK_OR_TIMEOUT] `GET /api/admin/students` -> HTTP `0` (4x)
- **Sampel Bot:** #41 (`SKOLA_OPERATOR_WRITE`)
- **Cuplikan Respons:** `timed out`

### [NETWORK_OR_TIMEOUT] `GET /api/admin/school` -> HTTP `0` (1x)
- **Sampel Bot:** #47 (`SKOLA_OPERATOR_WRITE`)
- **Cuplikan Respons:** `timed out`
