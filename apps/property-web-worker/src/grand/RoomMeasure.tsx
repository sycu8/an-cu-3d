import type {Room} from "../types";
import {checkSize,emptySize,labels,type Size} from "./measure";
import {fmt} from "./inventory";

export type Visit={item:string;room:string;size:Size};
export const blankVisit:Visit={item:"Giường",room:"",size:emptySize};
export function Measure({rooms,value,change,show}:{rooms:Room[];value:Visit;change:(v:Visit)=>void;show:(room:string)=>void}){
  const room=rooms.find(r=>r.id===value.room)??rooms.find(r=>r.type==="bedroom")??rooms.find(r=>r.type==="living")??rooms[0];
  const result=checkSize(value.size);
  return <section className="gp-board gp-measure">
    <h3>Đồ đạc có vừa không?</h3>
    <div className="gp-row">
      <label>Món đồ <select value={value.item} onChange={e=>change({...value,item:e.target.value,size:emptySize})}>
        {["Giường","Tủ quần áo","Bàn làm việc","Sofa","Bàn ăn","Khác"].map(i=><option key={i}>{i}</option>)}
      </select></label>
      <label>Phòng đặt đồ <select value={room.id} onChange={e=>change({...value,room:e.target.value,size:emptySize})}>
        {rooms.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
      </select></label>
      <button onClick={()=>show(room.id)}>Xem {room.name} trên sơ đồ</button>
    </div>
    <p>{room.type==="bedroom"?"Đứng ở cửa phòng để kiểm tra tầm nhìn từ bên ngoài và khoảng kéo ngăn tủ.":room.type==="living"?"Kiểm tra đường từ cửa chính đến lô gia và chỗ để đồ gần lối vào.":"Kiểm tra lối ra vào, chỗ mở cửa và tủ lưu trữ."}</p>
    <p>Nhập số đo thực tế theo cm. Chỉ đo phần trống sau khi trừ vùng mở cửa và các vật cản. Đổi phòng hoặc món đồ sẽ xóa số đo của lần thử này.</p>
    <div className="gp-fields">{(Object.keys(labels) as (keyof Size)[]).map(k=>
      <label key={k}>{labels[k]} (cm)<input type="number" min={k==="clearance"?0:0.1} step="any" max={10000} inputMode="decimal" value={value.size[k]} onChange={e=>change({...value,size:{...value.size,[k]:e.target.value}})}/></label>)}</div>
    <p role="status">{result?<><strong>{result.ok?"Đủ chỗ theo số đo đã nhập.":"Chưa đủ chỗ theo chiều đặt này."}</strong> Chiều rộng {result.across<0?"thiếu":"còn"} {fmt(Math.abs(result.across))} cm, chiều sâu {result.front<0?"thiếu":"còn"} {fmt(Math.abs(result.front))} cm sau khi chừa lối đi.</>:"Cần đủ năm số đo hợp lệ để đối chiếu. Không lấy kích thước từ hình minh họa."}</p>
    <small>Phép tính chỉ xét mặt sàn hình chữ nhật theo chiều đã chọn. Kiểm tra riêng chiều cao và đường vận chuyển. Số đo chỉ dùng trong phiên xem.</small>
  </section>;
}
