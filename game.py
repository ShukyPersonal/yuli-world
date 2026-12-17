import os,pathlib,subprocess as sp,threading,struct,time,json,math,re,urllib.request
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
root=pathlib.Path(__file__).resolve().parent
model=pathlib.Path.home()/'podcast-digest/models/ggml-ivrit-large-v3-turbo.bin'
url='http://127.0.0.1:18747'
last=time.time()
lock=threading.Lock()
proc=None
def exchange(worker,packet=None):
 # Bound both pipe writes and reads. A stalled worker must not block later turns.
 timeout=threading.Timer(10,worker.kill)
 timeout.daemon=True
 timeout.start()
 try:
  if packet is not None:
   worker.stdin.write(packet)
   worker.stdin.flush()
  reply=worker.stdout.readline()
  if not reply:raise RuntimeError('Empty speech response')
  return reply.rstrip(b'\n')
 except Exception:
  worker.kill()
  worker.wait()
  raise
 finally:timeout.cancel()
def engine():
 global proc
 if proc is None or proc.poll() is not None:
  proc=sp.Popen([root/'listen',model],stdin=sp.PIPE,stdout=sp.PIPE,stderr=sp.DEVNULL)
  if exchange(proc)!=b'ready':
   proc.kill()
   proc.wait()
   raise RuntimeError('Whisper unavailable')
def recognize(data):
 with lock:
  engine()
  reply=exchange(proc,struct.pack('i',len(data)//4)+data)
  score,ns,s=reply.split(b' ',2)
  # A truncated Hebrew token must not disable recognition or change an answer.
  text=s.decode(errors='replace').strip()
  if '\ufffd' in text:text=''
  return dict(text=text,score=float(score),silence=float(ns))
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def send(self,data,mime='application/json'):
  global last
  last=time.time()
  if isinstance(data,dict):data=json.dumps(data).encode()
  self.send_response(200);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(data)))
  self.send_header('Cache-Control','no-store');self.send_header('X-Frame-Options','DENY')
  self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'")
  self.end_headers();self.wfile.write(data)
 def do_GET(self):
  if self.headers.get('Host')!=url[7:]:return self.send_error(403)
  name=self.path.split('?')[0][1:] or 'index.html'
  if name=='warm':
   try:
    with lock:engine()
   except Exception:return self.send_error(503)
   return self.send({'ready':True})
  if name=='ping':return self.send({'yuli':True})
  if not re.fullmatch(r'(voice/)?[a-zA-Z0-9]+\.(html|js|css|json|mp3|svg)',name):return self.send_error(404)
  f=root/'public'/name
  if not f.is_file():return self.send_error(404)
  self.send(f.read_bytes(),{'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.mp3':'audio/mpeg','.svg':'image/svg+xml'}[f.suffix])
 def do_POST(self):
  if self.path!='/hear' or self.headers.get('Origin')!=url or self.headers.get('Host')!=url[7:]:return self.send_error(403)
  size=int(self.headers.get('Content-Length',0))
  if size<3200 or size>1536000 or size%4:return self.send_error(400)
  data=self.rfile.read(size)
  if not all(abs(x)<=1.1 for x in memoryview(data).cast('f')):return self.send_error(400)
  try:self.send(recognize(data))
  except Exception:self.send_error(503)
def launch():
 sp.run(['/usr/bin/open','-a','Google Chrome',url])
class GameServer(ThreadingHTTPServer):
 request_queue_size=64
if __name__=='__main__':
 try:server=GameServer(('127.0.0.1',18747),Handler)
 except OSError:
  if json.load(urllib.request.urlopen(url+'/ping',timeout=2)).get('yuli'):launch()
  raise SystemExit
 server.timeout=2
 if not os.getenv('YULI_TEST'):launch()
 try:
  while time.time()-last<150:server.handle_request()
 finally:
  if proc:proc.terminate()
