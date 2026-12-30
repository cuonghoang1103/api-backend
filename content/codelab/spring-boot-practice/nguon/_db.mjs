export const db = `CREATE TABLE device(id int PRIMARY KEY, label text NOT NULL, room text NOT NULL);
CREATE TABLE loan(id int PRIMARY KEY, device_id int REFERENCES device, member text NOT NULL,
                  days int NOT NULL, returned boolean NOT NULL);
INSERT INTO device VALUES (1,'Mic','A'),(2,'Lens','A'),(3,'Tripod','B'),(4,'Mic','B');
INSERT INTO loan VALUES (10,1,'U1',2,true),(11,1,'U2',3,false),(12,2,'U1',1,false),(13,4,'U1',2,true);`;
