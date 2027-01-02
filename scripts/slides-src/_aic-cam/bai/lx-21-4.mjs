export const title = "A full disk and a dying disk: data first";
export const pages = [
  ["cover","The disk is full. Is it failing?","A photo will not open. Check the data before cleaning up."],
  ["gate","Stop at the first sign of damage","Leave the files alone while you check.","Listen first","Steady clicks?","Stop and get help","Read the status"],
  ["terminal","How much space remains?","Read the data volume on this Mac.","Selected columns","df -h /System/Volumes/Data\nFilesystem Size Used Avail Capacity … Mounted on\n/dev/disk3s5 926Gi 873Gi 12Gi 99% … /System/Volumes/Data","12Gi",""],
  ["terminal","Ask the drive for its own report","A good report can miss a fault.","Mac","diskutil info disk0 | grep SMART\n   SMART Status:              Verified","Verified",""],
  ["terminal","What if the drive will not answer?","The account could not read the result.","Linux","smartctl -H /dev/nvme0n1 | tail -1\nSmartctl open device: /dev/nvme0n1 failed: Permission denied","Permission denied",""],
  ["terminal","Read the file system's own count","Save the count and back up important data.","Selected columns","BTRFS info (device sdb1): … corrupt 4","corrupt 4",""],
  ["terminal","How do we check a copy?","Use a new practice folder. Copying can replace files.","Practice copy","mkdir sao-luu\nrsync -a anh-cuoi/ sao-luu/anh-cuoi/","rsync",""],
  ["question","What will the comparison print?","One byte in the practice copy was changed.","Your turn","diff -rq anh-cuoi sao-luu/anh-cuoi","diff -rq",""],
  ["result","The second photo differs","The copy is still the same size.","Answer","Files anh-cuoi/anh-2.jpg and sao-luu/anh-cuoi/anh-2.jpg differ","differ",""],
  ["terminal","Size alone misses the change","Both files have exactly the same byte count.","Practice folder","ls -l anh-cuoi/anh-2.jpg sao-luu/anh-cuoi/anh-2.jpg \\\n  | awk '{print $5, $NF}'\n4194304 anh-cuoi/anh-2.jpg\n4194304 sao-luu/anh-cuoi/anh-2.jpg","4194304",""],
  ["terminal","Which disk is full on Linux?","The root and boot volumes have different uses.","Fedora","df -h / /boot\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p1  477G  456G   20G  96% /\n/dev/sda2       2.0G  637M  1.2G  35% /boot","96%",""],
  ["terminal","See how much room logs use","Use the system's own tools for logs.","Fedora","journalctl --disk-usage\nArchived and active journals take up 3.9G in the file system.","3.9G",""],
  ["terminal","Which folder is largest?","Use the practice folder on a healthy disk.","Practice folder","du -sh * | sort -rh\n 60M\ttai-ve\n 25M\tphim\n 12M\tanh-cuoi","60M",""],
  ["terminal","Try finding large files","A large folder may hold many small files.","Your turn","find . -type f -size +10M -exec ls -lh {} + \\\n  | awk '{print $5, $6, $7, $NF}'\n25M Dec 28 ./phim/phim-cu.mp4\n60M Dec 28 ./tai-ve/cai-dat.dmg","+10M",""],
  ["fork","Can we start cleaning?","A cloud folder may share changes across devices.","Check the backup first","Does the disk report errors?","Protect the data and stop","Ask what can be moved"],
  ["check","A plan for the photos","Let Mai choose which files to move.","Before any clean-up","Keep the original","Check the copy by content","Measure space again"],
];
