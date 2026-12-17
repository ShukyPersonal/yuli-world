#include <unistd.h>
#include <mach-o/dyld.h>
#include <limits.h>
#include <libgen.h>
int main(void){
 char path[PATH_MAX];uint32_t size=sizeof path;
 if(_NSGetExecutablePath(path,&size)||chdir(dirname(path))||chdir("../Resources/Yuli"))return 1;
 int child=fork();if(child<0)return 1;if(child)return 0;
 setsid();
 execl("/opt/homebrew/bin/python3","python3","-B","game.py",(char*)0);
 return 1;
}
