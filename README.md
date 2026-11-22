# qrgen-cli

Make QR codes from your terminal. Print them in the console or save as PNG/SVG. No install needed.

```bash
npx qrgen-cli https://example.com
```

## Usage

```bash
npx qrgen-cli <text or url> [options]
npx qrgen-cli --wifi <name> --password <pass>
```

| Option | Description |
| --- | --- |
| `-o, --output <file>` | Save to `.png` or `.svg` (default: print in terminal) |
| `-s, --size <px>` | PNG/SVG width in pixels (default `512`) |
| `-m, --margin <n>` | Quiet zone in modules (default `2`) |
| `--dark <hex>` / `--light <hex>` | Colors (default `#000000` / `#ffffff`) |
| `-e, --level <L\|M\|Q\|H>` | Error correction (default `M`) |
| `--wifi <name>` | Create a "join WiFi" QR code |
| `--password <pass>` | WiFi password |
| `--security <type>` | `WPA` (default), `WEP` or `nopass` |
| `--hidden` | Hidden WiFi network |

## Examples

```bash
npx qrgen-cli "Hello world"                              # show in terminal
npx qrgen-cli https://example.com -o site.png            # save PNG
npx qrgen-cli https://example.com -o site.svg --dark "#1d4ed8"
npx qrgen-cli --wifi "Home WiFi" --password "secret123" -o wifi.png
```

Print the WiFi QR and put it on your fridge. Guests scan it and join without typing the password.

Global install gives you the short `qrgen` command:

```bash
npm i -g qrgen-cli
qrgen https://example.com
```

## License

MIT
