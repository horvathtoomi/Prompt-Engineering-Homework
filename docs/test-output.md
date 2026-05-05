## GET /api/v1/status
**Leírás:** Visszaadja a szerver aktuális állapotát és verzióját.

### Paraméterek
Ez az endpoint nem fogad paramétereket.

### Response
A szerver válasza egy JSON objektum, amely a szerver állapotát írja le.

| Kód | Leírás           | Tartalom                                     |
|-----|------------------|----------------------------------------------|
| 200 | Rendszer online  | `{"status": "online", "version": "1.0.0"}` |
| 500 | Belső szerverhiba | `{"error": "Belső szerverhiba"}`          |

### Hibakódok
*   **500 Internal Server Error:** Jelzi, hogy a szerver belső hibát észlelt, és nem tudta teljesíteni a kérést.

### Példák

**cURL:**
```bash
curl -X GET "https://api.example.com/api/v1/status"
```

**Python (requests):**
```python
import requests

try:
    response = requests.get("https://api.example.com/api/v1/status")
    response.raise_for_status()  # Hibát dob, ha a válasz nem 2xx
    data = response.json()
    print(f"Szerver állapota: {data['status']}, verzió: {data['version']}")
except requests.exceptions.RequestException as e:
    print(f"Hiba történt: {e}")
except KeyError:
    print("A válasz nem tartalmazza a várt kulcsokat.")

```

**Példa sikeres válasz (200 OK):**
```json
{
  "status": "online",
  "version": "1.0.0"
}
```

**Példa belső szerverhiba válasz (500 Internal Server Error):**
```json
{
  "error": "Belső szerverhiba"
}
```