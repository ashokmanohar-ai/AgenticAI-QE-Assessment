//go:build windows

package main
import("fmt";"os";"os/exec";"path/filepath";"syscall";"unsafe")
func message(s string){p,_:=syscall.UTF16PtrFromString(s);t,_:=syscall.UTF16PtrFromString("AgenticAI QA – UAT Console");syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0,uintptr(unsafe.Pointer(p)),uintptr(unsafe.Pointer(t)),0x10)}
func main(){self,err:=os.Executable();if err!=nil{message(err.Error());return};root:=filepath.Dir(self);node,err:=exec.LookPath("node.exe");if err!=nil{message("Node.js 22.13+ is required. Install Node.js LTS, then run Setup-UAT.cmd and reopen this application.");return};script:=filepath.Join(root,"uat","server.cjs");if _,err=os.Stat(script);err!=nil{message("Keep AgenticAI-QA.exe in the extracted framework folder, next to the uat directory.");return};log,err:=os.Create(filepath.Join(root,"uat-launch.log"));if err!=nil{message(err.Error());return};defer log.Close();cmd:=exec.Command(node,script,"--open");cmd.Dir=root;cmd.Stdout=log;cmd.Stderr=log;cmd.SysProcAttr=&syscall.SysProcAttr{HideWindow:true,CreationFlags:0x08000000};if err=cmd.Run();err!=nil{message(fmt.Sprintf("Console stopped: %v\nSee uat-launch.log in the framework folder.",err))}}
