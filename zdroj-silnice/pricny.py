# příčný náklon a hrboly vozovek mimo centrum na vykresleném terénu: python3 pricny.py <praha-test/d/> <S.pkl>
import sys,os;os.environ['PO']='1';sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from propady import *
S=pickle.load(open(sys.argv[2],'rb')); import collections
C=collections.defaultdict(lambda:[0,0,0,0,0]); HOR=[]
for n,s in enumerate(S):
    if not s['k'] or not s['h']: continue
    g=s['g']; off=s.get('off') or 0; w=s['w']/2; tr='dálnice' if s['k']>=17 else 'hlavní' if s['k']>3 else 'sběrné' if s['k']>1 else 'místní'
    for a,b,br in s['h']:
        if br or b-a<5: continue
        t=np.arange(a+1,b,5.); P=shapely.get_coordinates(shapely.line_interpolate_point(g,t))[:,:2]; Q=shapely.get_coordinates(shapely.line_interpolate_point(g,np.minimum(t+1,g.length)))[:,:2]; R=shapely.get_coordinates(shapely.line_interpolate_point(g,np.maximum(t-1,0)))[:,:2]
        v=Q-R; v/=np.hypot(*v.T)[:,None]+1e-9; N=np.c_[-v[:,1],v[:,0]]; X=P+N*off
        L=X+N*w; M=X-N*w; c=(abs(X[:,0])<HX)&(abs(X[:,1])<HZ); z=teren(*X.T); tilt=np.abs(teren(*L.T)-teren(*M.T))/(2*w)
        m=~c&~np.isnan(tilt); q=C[tr]; q[0]+=m.sum(); q[1]+=(tilt[m]>.1).sum(); q[2]+=(tilt[m]>.2).sum()
        if len(z)>8:
            h=np.abs(z[4:-4]-(z[:-8]+z[8:])/2); q[3]+=(h[m[4:-4]]>1).sum()
            if tr!='místní': HOR+=[(round(float(h[i]),2),'hrb',*map(round,X[i+4])) for i in np.flatnonzero(m[4:-4]&(h>1.5))]
        if tr!='místní': HOR+=[(round(float(tilt[i]),2)*5,'nak',*map(round,X[i])) for i in np.flatnonzero(m&(tilt>.3))]
for k,q in C.items(): print(k,q[0]*5//1000,'km  nad 10 %',round(100*q[1]/q[0],2),' nad 20 %',round(100*q[2]/q[0],2),' hrb > 1 m',round(100*q[3]/q[0],2))
HOR.sort(reverse=True); print(HOR[:12])
