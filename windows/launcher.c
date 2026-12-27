// Windows x64. Open the adjacent portable app in the default browser.
typedef unsigned short W;
#define API __attribute__((ms_abi))
extern unsigned API GetModuleFileNameW(void *,W *,unsigned);
extern long long API ShellExecuteW(void *,const W *,const W *,const W *,const W *,int);
extern int API MessageBoxW(void *,const W *,const W *,unsigned);
extern void API ExitProcess(unsigned);
static W path[32768];
void API start(void) {
 unsigned n=GetModuleFileNameW(0,path,32768);
 if(n && n<32740) {
  while(n && path[n-1]!=92)n--;
  const W *p=L"ManualFill.html";
  while(*p)path[n++]=*p++;
  path[n]=0;
  if(ShellExecuteW(0,L"open",path,0,0,1)>32)ExitProcess(0);
 }
 MessageBoxW(0,L"Extract all files and open ManualFill.html in Chrome or Edge.",L"ManualFill",16);
 ExitProcess(1);
}
