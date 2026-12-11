import LatePortal from "./LatePortal";
import {busIndex} from "./store";
// Driver page: all late-student messages for the driver's bus, with reply.
export default function DriverLate({s,force}){const i=busIndex(s,s.sess.bus);return<section className="wrap"><div style={{maxWidth:680,margin:"0 auto"}}>{i>=0&&<LatePortal s={s} force={force} by={s.sess.by} bus={s.routes[i].bus}/>}</div></section>}
