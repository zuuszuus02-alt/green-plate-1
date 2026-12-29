export const weekly = [
  [['Idli Vada'],['Rice, Dal, Chana Masala and Curd'],['Chapati, Butter Chicken, Rice and Dal'],['Paneer']],
  [['Buns'],['Pulav and Sweet'],['Parota, Nariyal Chicken Curry and Rice Dal'],['Mushroom']],
  [['Puri Bhaji'],['Rice, Dal, Mixed Vegetable and Papad'],['Biryani'],['Egg Biryani']],
  [['Idli Vada'],['Rice, Dal, Beans and Curd'],['Chapati, Chicken Hyderabadi and Rice Dal'],['Paneer']],
  [['Bread Omelette'],['Biryani'],['Egg Fried Rice'],['Egg Fried Rice']],
  [['Pav Bhaji'],['Rice, Dal, Mutter Paneer and Curd'],['Parota, Nariyal Chicken Curry and Rice Dal'],['Mixed Veg']],
  [['Masala Dosa'],['Pulav and Sweet'],['Ghee Rice and Chicken Kabab'],['Egg Masala']]
];
export function seed(db) {
  if (db.prepare('SELECT count(*) n FROM facilities').get().n) return;
  db.prepare('INSERT INTO facilities VALUES (1,?,?,?)').run('Green Plate Demo','Maple Hostel','Main Mess');
  const insert=db.prepare('INSERT INTO menu(facility_id,weekday,meal,variant,items) VALUES (1,?,?,?,?)');
  weekly.forEach((day,i)=>day.forEach((items,j)=>insert.run(i,['Breakfast','Lunch','Dinner','Dinner'][j],['Standard','Standard','Non-Veg','Veg'][j],items[0])));
  // Sample records are created only in the explicitly named demo facility.
  const add=db.prepare('INSERT INTO records(facility_id,date,meal,item,prepared,served,students,absent,kitchen,plate,recovered,disposed,compost,cost,reason,notes) VALUES (1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
  const feedback=db.prepare('INSERT INTO feedback(facility_id,date,meal,participant,rating,sufficient,excessive,quality,menu_ok,finished,left_food,reason,suggestions) VALUES (1,?,?,?,?,?,?,?,?,?,?,?,?)');
  const attendance=db.prepare('INSERT INTO attendance(facility_id,date,meal,participant,attending,portion) VALUES (1,?,?,?,?,?)');
  for(let d=13;d>=0;d--){
    const date=new Date();date.setDate(date.getDate()-d);
    const day=localDate(date);
    ['Breakfast','Lunch','Dinner'].forEach((meal,j)=>{
      const prepared=Math.round(( [35,65,58][j]+((d*7+j*3)%13)) *10)/10;
      const kitchen=Math.round(prepared*(.07+((d+j*2)%6)*.012)*10)/10;
      const plate=Math.round(prepared*(.035+((d*3+j)%5)*.008)*10)/10;
      const recovered=1, compost=Math.round((kitchen-recovered+plate)*.35*10)/10;
      const disposed=Math.round((kitchen-recovered+plate-compost)*10)/10;
      add.run(day,meal,weekly[(date.getDay()+6)%7][j][0],prepared,Math.round((prepared-kitchen)*10)/10,80+j*18+d%9,4,kitchen,plate,recovered,disposed,compost,110,['Excessive portion size','Not hungry','Did not like the menu'][j],'Demonstration record');
      for(let p=0;p<3;p++){
        const left=(d+j+p)%4===0;
        feedback.run(day,meal,'demo-'+p,3+(d+j+p)%3,'Yes',left?'Yes':'No','Yes','Yes',left?'No':'Yes',left?'Yes':'No',left?'Excessive portion size':'Not applicable','');
        attendance.run(day,meal,'demo-'+p,'Yes',['Small','Regular','Large'][p]);
      }
    });
  }
}
export function localDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
