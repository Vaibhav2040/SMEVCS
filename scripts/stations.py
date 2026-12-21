import sys
import json,collections,os
d=json.load(open(sys.argv[1]))
os.chdir('src/main/webapp/voltpilot')
states=collections.defaultdict(list)
for x in d['fuel_stations']:
 if x.get('access_code')!='public' or x.get('status_code')!='E' or x.get('country')!='US' or x.get('fuel_type_code')!='ELEC' or x.get('state') not in 'AK AL AR AZ CA CO CT DC DE FL GA HI IA ID IL IN KS KY LA MA MD ME MI MN MO MS MT NC ND NE NH NJ NM NV NY OH OK OR PA PR RI SC SD TN TX UT VA VT WA WI WV WY'.split():continue
 if not (x['latitude'] and x['longitude'] and x['state']):continue
 states[x['state']].append([x[k] or '' for k in 'station_name street_address city zip latitude longitude ev_connector_types ev_dc_fast_num ev_level2_evse_num ev_network access_days_time ev_pricing date_last_confirmed restricted_access'.split()])
os.makedirs('stations',exist_ok=True)
for k,v in states.items():json.dump(v,open('stations/'+k+'.json','w'),separators=(',',':'))
print(len(states),sum(map(len,states.values())),sorted(states),max(x[12] for v in states.values() for x in v))
json.dump(dict(sorted((k,len(v)) for k,v in states.items())),open('states.json','w'))
