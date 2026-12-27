import argparse, json, swisseph as s, pathlib
parser=argparse.ArgumentParser(description="Reproduce native references with unpacked bundled Swiss ephemerides")
parser.add_argument("ephe_dir",type=pathlib.Path)
parser.add_argument("output",type=pathlib.Path)
args=parser.parse_args()
base=json.load(open(pathlib.Path(__file__).with_name('clean-18d04d7h5b5-native.json')))
path=args.ephe_dir.resolve()
minor_ids=sorted(int(p.stem[2:-1] if p.name.startswith('se') else p.stem[1:-1]) for p in path.glob('*s.se1'))
assert len(minor_ids)==82
main={1:17,2:18,3:19,4:20,2060:15,5145:16}
out={'reference':'Native PySwissEph 2.10.3.2 / Swiss Ephemeris '+s.version,
     'data':'Same bundled Swiss ephemeris files as app, not independent JPL data','minorIds':minor_ids,
     'positionToleranceDeg':1e-5,'speedToleranceDegPerDay':1e-5,'cases':[]}
for c in base['cases']:
 for z,mode in [('Tropikal',None),('Lahiri',1)]:
  s.close();s.set_ephe_path(str(path));s.set_sid_mode(mode or 0)
  s.set_delta_t_userdef(c['deltaT']/86400 if c['eopStatus'] else -1e-10)
  flag=258+(65536 if mode is not None else 0)
  def calc(i):
   a,f=s.calc(c['tt'],i,flag)
   assert f&7==2 and f&256 and f&65536==flag&65536,(c['name'],z,i,f)
   return [a[0],a[3],f]
  asteroid={str(i):calc(main.get(i,10000+i)) for i in sorted([*main,*minor_ids])}
  planets={str(i):calc(i) for i in range(14)}
  cusps,axes=s.houses_ex(c['ut1'],c['lat'],c['lon'],b'P',flag&65536)
  out['cases'].append({'name':c['name'],'jd':c['jd'],'lat':c['lat'],'lon':c['lon'],'tt':c['tt'],'ut1':c['ut1'],'z':z,'flags':flag,'asteroids':asteroid,'planets':planets,'cusps':cusps,'axes':axes})
  print(c['name'],z,len(asteroid),flush=True)
json.dump(out,args.output.open('x'),separators=(',',':'))
