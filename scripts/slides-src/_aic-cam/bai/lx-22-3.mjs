export const title = "Event Viewer, Services and four admin panels of Windows";
export const pages = [
  ["cover","Why is it slow at ten every night?","Follow the clock on Windows."],
  ["terminal","Start with the event log","Choose Windows Logs and then System.","Windows Run","eventvwr.msc","eventvwr.msc",""],
  ["check","Narrow the time window","Compare events close to ten.","Filter the current log","Pick the time of the slowdown","Choose Critical and Error","Sort by Source"],
  ["terminal","Count a whole week for comparison","Start seven days before the current time.","PowerShell","$tu = (Get-Date).AddDays(-7)\nGet-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2;\n  StartTime = $tu } `\n  -ErrorAction SilentlyContinue |","AddDays(-7)",""],
  ["terminal","Group the events by source","Read the five largest groups first.","Pipeline continued","  Group-Object ProviderName |\n  Sort-Object Count -Descending |\n  Select-Object -First 5 |\n  Format-Table Count, Name","ProviderName",""],
  ["terminal","Which source appears most often?","The largest count covers the whole week.","Selected lines","Count Name\n  135 Service Control Manager\n   15 Microsoft-Windows-DistributedCOM\n    1 Microsoft-Windows-Kernel-Power","135",""],
  ["terminal","Read a service in context","Read Status next to Startup Type.","Windows Run","services.msc","services.msc",""],
  ["terminal","Check one service by name","This service is running and starts on its own.","Selected lines","Get-CimInstance Win32_Service -Filter \"Name='sshd'\" |\n  Format-List Name, State, StartMode, StartName, PathName\nName      : sshd\nState     : Running\nStartMode : Auto","Running",""],
  ["terminal","What if a device has a warning?","Read the device status before making a change.","Windows","pnputil /enum-devices /problem","/problem",""],
  ["terminal","Does Windows see the disks?","Both disks report a healthy state here.","Selected lines","Get-PhysicalDisk |\n  Format-Table MediaType, BusType, HealthStatus, OperationalStatus\nMediaType BusType HealthStatus OperationalStatus\nSSD       SATA    Healthy      OK\nSSD       NVMe    Healthy      OK","Healthy",""],
  ["terminal","Find jobs near ten","Sort by Next Run Time.","Sample output","taskschd.msc","taskschd.msc",""],
  ["terminal","Keep a smaller list of jobs","Exclude disabled jobs and the Microsoft folder.","PowerShell","$viec = Get-ScheduledTask |\n  Where-Object { $_.State -ne 'Disabled' -and\n    $_.TaskPath -notlike '\\Microsoft\\*' }","Disabled",""],
  ["question","What will the job count print?","Count the filtered list, not the whole library.","Your turn","$viec.Count","Count",""],
  ["result","There are 36 jobs left","The answer is 36 after filtering.","Answer","36","36",""],
  ["check","Try a time check on your PC","A result of 0x0 means the last run ended well.","Task Scheduler Library","Find the next run time","Read the trigger and action","Compare the last result"],
  ["gate","Can Duy test one change?","With permission, disable one job for a test.","Check the owner","Unknown job?","Stop and ask for help","Check with Duy"],
];
