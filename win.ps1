# small helper: does what node asks for, one line at a time
Add-Type -AssemblyName System.Drawing,System.Windows.Forms
Add-Type @'
using System;using System.Text;using System.Runtime.InteropServices;
public class W{
[StructLayout(LayoutKind.Sequential)]public struct R{public int L,T,Rr,B;}
[StructLayout(LayoutKind.Sequential)]public struct P{public int X,Y;}
[DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern IntPtr FindWindow(string c,string t);
[DllImport("user32.dll")]public static extern bool GetWindowRect(IntPtr h,out R r);
[DllImport("user32.dll")]public static extern bool ClientToScreen(IntPtr h,ref P p);
[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();
[DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int n);
[DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);
[DllImport("user32.dll")]public static extern bool SetWindowPos(IntPtr h,IntPtr a,int x,int y,int w,int t,uint f);
[DllImport("user32.dll")]public static extern bool SetCursorPos(int x,int y);
[DllImport("user32.dll")]public static extern void mouse_event(uint f,int x,int y,uint d,UIntPtr e);
[DllImport("user32.dll")]public static extern void keybd_event(byte v,byte s,uint f,UIntPtr e);
[DllImport("user32.dll")]public static extern uint MapVirtualKey(uint c,uint t);
[DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern int GetClassName(IntPtr h,StringBuilder s,int n);
[DllImport("user32.dll")]public static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);
public static string Key(byte v,int ms){uint x=(v>=0x21&&v<=0x28)?1u:0u;byte s=(byte)MapVirtualKey(v,0);keybd_event(v,s,x,UIntPtr.Zero);System.Threading.Thread.Sleep(ms);keybd_event(v,s,x|2,UIntPtr.Zero);return "ok";}
public static string Front(){var s=new StringBuilder(200);GetClassName(GetForegroundWindow(),s,200);return s.ToString();}
public static string Rect(IntPtr h){R r;GetWindowRect(h,out r);return r.L+","+r.T+","+r.Rr+","+r.B;}
public static string Click(IntPtr h,int x,int y){P p;p.X=x;p.Y=y;ClientToScreen(h,ref p);SetCursorPos(p.X,p.Y);System.Threading.Thread.Sleep(80);mouse_event(2,0,0,0,UIntPtr.Zero);System.Threading.Thread.Sleep(60);mouse_event(4,0,0,0,UIntPtr.Zero);return p.X+","+p.Y;}
}
'@
function Game{[W]::FindWindow('TheInnIsFreeWindow',[NullString]::Value)}
function Box{[W]::FindWindow('#32770','The Inn Is Free')}
function Shot($f){$s=[System.Windows.Forms.SystemInformation]::PrimaryMonitorSize;$b=New-Object System.Drawing.Bitmap $s.Width,$s.Height;$g=[System.Drawing.Graphics]::FromImage($b);$g.CopyFromScreen(0,0,0,0,$b.Size);$b.Save($f);$g.Dispose();$b.Dispose();"$($s.Width)x$($s.Height)"}
while($null -ne ($l=[Console]::In.ReadLine())){try{$r=Invoke-Expression $l}catch{$r="ERR "+$_}
[Console]::Out.WriteLine(($r|Out-String).Trim());[Console]::Out.WriteLine('##done');[Console]::Out.Flush()}
