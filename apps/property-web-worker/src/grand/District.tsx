// Relationships are based on the developer's district overview, not surveyed coordinates.
export const districtSource="https://market.vinhomes.vn/en/blog/ban-do-vinhomes-grand-park";
export const districts=[
  ["The Rainbow","Cụm căn hộ phía tây, giữa Nguyễn Xiển và Vành đai 3.","phan-khu/the-rainbow-vinhomes-grand-park"],
  ["The Origami","Cụm căn hộ với các khu vườn theo phong cách Nhật.","blog/the-origami-vinhomes-grand-park"],
  ["The Manhattan","Khu thấp tầng, nhà phố và biệt thự cạnh công viên.","en/blog/ban-do-vinhomes-grand-park"],
  ["The Beverly","Cụm căn hộ ở trung tâm đô thị.","phan-khu/the-beverly-vinhomes-grand-park"],
  ["The Beverly Solari","Tiếp cận trục Phước Thiện, Châu Thổ và Vành đai 3.","blog/phan-khu-the-beverly-solari"],
  ["Glory Heights","Trên trục mua sắm Rodeo, đối diện Vincom Mega Mall.","phan-khu/glory-heights-vinhomes-grand-park"],
  ["The Opus One","Gần Vincom Mega Mall và công viên 36 ha.","en/phan-khu/the-opus-one-vinhomes-grand-park"],
];

export function District({zone,pick}:{zone:number;pick:(n:number)=>void}){
  return <div className="gp-board">
    <svg viewBox="0 0 480 404" aria-label="Sơ đồ liên kết các khu chức năng, không theo tỷ lệ">
      <rect width="480" height="404" rx="16" fill="#dfeada"/>
      <path d="M476 8 Q416 128 452 226 T430 384 Q335 335 260 370 T0 352" stroke="#a5d2d4" strokeWidth="44" fill="none"/>
      <path d="M38 346 L38 36 L420 36 M58 191 L386 191 L408 306 M128 85 L416 85" stroke="#fffef4" strokeWidth="15" fill="none"/>
      <path d="M226 4 L145 345" stroke="#fffaf1" strokeWidth="25"/>
      <path d="M226 4 L145 345" stroke="#cb8f56" strokeWidth="4" strokeDasharray="9 4"/>
      <path d="M258 207 Q308 190 359 217 T382 291 Q353 350 290 332 T230 291 Q186 239 258 207" fill="#96c5a1"/>
      <path d="M344 300 Q302 318 274 275 T360 251 Q397 268 344 300" fill="#9cced5"/>
      <g fontSize="14" fill="#284f44" fontWeight="600">
        <text x="237" y="23">Phước Thiện</text><text transform="translate(23 270) rotate(-90)">Nguyễn Xiển</text>
        <text transform="translate(165 318) rotate(-77)">Vành đai 3</text>
        <text x="244" y="179">Vincom Mega Mall</text><text x="244" y="236">Công viên 36 ha</text>
        <text x="124" y="381">Sông Tắc</text><text transform="translate(459 248) rotate(-90)">Sông Đồng Nai</text>
      </g>
      {[[50,219],[53,105],[218,298]].map(([x,y],i)=><g key={i} transform={"translate("+x+" "+y+")"} style={{cursor:"pointer"}} onClick={()=>pick(i)}>
        <rect width="115" height="49" rx="10" fill={zone===i?"#105c50":"#fffdf2"}/>
        <text x="57" y="29" textAnchor="middle" fontSize="14" fontWeight="bold" fill={zone===i?"white":"#194e40"}>{districts[i][0]}</text>
      </g>)}
      <rect x="231" y="58" width="179" height="85" rx="12" fill={zone>=3?"#105c50":"#c1d5c5"}/>
      <text x="320" y="96" fontSize="14" fontWeight="600" textAnchor="middle" fill={zone>=3?"white":"#194e40"}>Căn hộ trung tâm</text>
      <text x="320" y="117" fontSize="12" textAnchor="middle" fill={zone>=3?"white":"#194e40"}>Chọn trong danh sách</text>
    </svg>
    <small>Sơ đồ liên kết minh họa, không theo tỷ lệ. Các nhóm thể hiện khu vực tương đối, chưa xác định ranh tòa. <a href={districtSource}>Nguồn tổng quan</a></small>
  </div>
}
