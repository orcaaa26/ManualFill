# Windows x64 launcher

The optional launcher opens the adjacent ManualFill.html in the registered browser. No Python runtime, local service or installation is needed. The HTML also works on its own. Build with the GNU x64 Windows cross-compiler from the repository root:

```sh
x86_64-w64-mingw32-gcc -Os -fshort-wchar -mwindows -nostdlib -Wl,-e,start windows/launcher.c -lshell32 -luser32 -lkernel32 -o ManualFill.exe
```

Keep binaries out of the source tree. Use the HTML directly if local device policy restricts unsigned applications.
