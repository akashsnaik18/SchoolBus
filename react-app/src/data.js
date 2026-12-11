export const INITIAL_ROUTES=[
 {school:"Greenwood High School",route:"Route 12 · Whitefield → School",cond:"Ravi Kumar",bus:"KA 01 F 4521",driver:"Ramesh Naik",dph:"+919811000001",area:"Whitefield",cap:"40",ph:"+919800000001",stops:[["Whitefield Main Rd","07:00",12.9698,77.75],["ITPL Gate","07:08",12.9856,77.7375],["Hoodi Circle","07:16",12.9917,77.716],["Mahadevapura","07:25",12.991,77.697],["KR Puram Bridge","07:34",13.005,77.695],["Tin Factory","07:42",12.997,77.67],["Greenwood High School","07:52",12.9784,77.6408]]},
 {school:"St. Mary’s Public School",route:"Route 5 · Jayanagar → School",cond:"Suresh Babu",bus:"KA 03 G 1187",driver:"Manjunath S",dph:"+919811000002",area:"Jayanagar",cap:"36",ph:"+919800000002",stops:[["Jayanagar 4th Block","07:10",12.925,77.583],["South End Circle","07:17",12.938,77.58],["Lalbagh West Gate","07:24",12.9507,77.5848],["Wilson Garden","07:33",12.948,77.597],["Richmond Circle","07:41",12.964,77.599],["St. Mary’s Public School","07:50",12.9756,77.607]]},
 {school:"Sunrise International",route:"Route 8 · Yelahanka → School",cond:"Mahesh Gowda",bus:"KA 05 H 7730",driver:"Prakash R",dph:"+919811000003",area:"Yelahanka",cap:"42",ph:"+919800000003",stops:[["Yelahanka New Town","06:55",13.1007,77.5963],["Attur Layout","07:03",13.093,77.587],["Jakkur Cross","07:12",13.078,77.607],["Hebbal Flyover","07:24",13.0358,77.597],["Mekhri Circle","07:34",13.0143,77.58],["Palace Guttahalli","07:41",13.002,77.572],["Sunrise International","07:50",12.99,77.57]]}
];
// Registered schools. ONLY these schools can log in. Add a school here (name must match the bus "school" name exactly).
export const SCHOOLS=[
 {name:"Greenwood High School",code:"GHS2026",adminPass:"admin123"},
 {name:"St. Mary’s Public School",code:"SMPS2026",adminPass:"admin123"},
 {name:"Sunrise International",code:"SIIS2026",adminPass:"admin123"}];
// Parents registered by each school (phone numbers). Only these parents can create an account.
export const SEED_ROSTER=[
 {school:"Greenwood High School",name:"Demo Parent G1",phone:"9900000011"},{school:"Greenwood High School",name:"Demo Parent G2",phone:"9900000012"},
 {school:"St. Mary’s Public School",name:"Demo Parent S1",phone:"9900000021"},{school:"St. Mary’s Public School",name:"Demo Parent S2",phone:"9900000022"},
 {school:"Sunrise International",name:"Demo Parent R1",phone:"9900000031"},{school:"Sunrise International",name:"Demo Parent R2",phone:"9900000032"}];
