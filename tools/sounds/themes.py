"""The site's original eight-bar loops, read at 48 kHz."""
import os,subprocess,numpy as np
def load(name):
    raw=subprocess.run(['ffmpeg','-v','error','-i',os.path.join(os.path.dirname(os.path.abspath(__file__)),'themes',name+'.mp3'),'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2)
