#include <ggml-backend.h>
#include <whisper.h>
#include <iostream>
#include <vector>
#include <cmath>
#include <algorithm>
int main(int argc,char** argv){
 if(argc!=2)return 1;
 ggml_backend_load_all_from_path("/opt/homebrew/opt/ggml/libexec");
 auto ctx=whisper_init_from_file_with_params(argv[1],whisper_context_default_params());
 if(!ctx)return 2;
 std::cout<<"ready"<<std::endl;
 int n;
 while(std::cin.read((char*)&n,4)&&n>0&&n<=384000){
 std::vector<float> v(n);
 if(!std::cin.read((char*)v.data(),n*4))break;
 float peak=.01;
 for(auto x:v)peak=std::max(peak,std::abs(x));
 for(auto& x:v)x*=.78f/peak;
 auto p=whisper_full_default_params(WHISPER_SAMPLING_GREEDY);
 p.language="he";p.no_context=true;p.greedy.best_of=1;p.temperature_inc=0;
 p.print_progress=p.print_realtime=p.print_timestamps=false;p.no_timestamps=true;
 p.max_tokens=n>170000?80:45;p.audio_ctx=std::max(256,n/320+(n<96000?30:80));p.single_segment=true;
 if(n<96000)p.initial_prompt="אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע עשר אחת עשרה שתים עשרה כן לא שוב עזרה די";
 std::string s; float sum=0,ns=1;int count=0;
 if(!whisper_full(ctx,p,v.data(),n)){
 for(int i=0;i<whisper_full_n_segments(ctx);i++){
 ns=whisper_full_get_segment_no_speech_prob(ctx,i);
 s+=whisper_full_get_segment_text(ctx,i);
 for(int j=0;j<whisper_full_n_tokens(ctx,i);j++)
 if(whisper_full_get_token_id(ctx,i,j)<whisper_token_eot(ctx)){
 sum+=whisper_full_get_token_p(ctx,i,j);count++;
 }
 }}
 for(auto& c:s)if(c=='\n'||c=='\r')c=' ';
 std::cout<<(count?sum/count:0)<<" "<<ns<<" "<<s<<std::endl;
 }
 whisper_free(ctx);
}
