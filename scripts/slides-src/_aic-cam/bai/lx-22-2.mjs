export const title = "Task Manager, Resource Monitor, Reliability Monitor";
export const pages = [
  ["cover","Why does the screen freeze?","Follow a photo sync on Windows."],
  ["flow","Start with Task Manager","Watch a few updates during the freeze.","Open|Task Manager","Sort|CPU use","Watch|The same app"],
  ["terminal","How many processors share the work?","Save the count in nhan.","PowerShell","$nhan = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors","NumberOfLogicalProcessors",""],
  ["terminal","Build the process list","Keep the three busiest processes.","PowerShell","Get-CimInstance Win32_PerfFormattedData_PerfProc_Process |\n  Where-Object Name -notin '_Total', 'Idle' |\n  Sort-Object PercentProcessorTime -Descending |\n  Select-Object -First 3 IDProcess, Name,\n    PercentProcessorTime,\n    @{n='CaMay';e={'{0:N1}%' -f ($_.PercentProcessorTime / $nhan)}} |\n  Format-Table","PercentProcessorTime",""],
  ["terminal","Why are there two percentages?","Task Manager shows the share of the whole PC.","Selected columns","IDProcess Name … PercentProcessorTime CaMay\n25820 powershell#3 … 103 6.4%","6.4%",""],
  ["terminal","Check the memory available now","This sample has 20828 MB available.","Selected lines","Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory |\n  Format-List AvailableMBytes,\n    PercentCommittedBytesInUse, PagesPersec\nAvailableMBytes            : 20828","20828",""],
  ["terminal","Read the other two fields","Watch the rate over time.","Selected lines","PercentCommittedBytesInUse : 36\nPagesPersec                : 0","PagesPersec",""],
  ["question","What will the startup count show?","How many entries are in the list?","Your turn","Get-CimInstance Win32_StartupCommand |\n  Measure-Object |\n  Select-Object Count","Count",""],
  ["result","The list has 25 entries","Check the impact of each entry separately.","Answer","Count\n-----\n   25","25",""],
  ["terminal","Find one entry by name","The first matching name is OneDriveSetup.","Selected lines","Get-CimInstance Win32_StartupCommand |\n  Where-Object Name -like 'OneDrive*' |\n  Select-Object -First 1 |\n  Format-List Name, Command, Location\nName     : OneDriveSetup","OneDriveSetup",""],
  ["terminal","Watch the disk while Nga works","Read the idle share and the queue together.","PowerShell","Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk |\n  Format-Table @{n='O';e={($_.Name -split ' ')[0]}},\n    PercentIdleTime, CurrentDiskQueueLength, AvgDisksecPerTransfer","PercentIdleTime",""],
  ["terminal","Is the disk busy in this sample?","The disks were idle for 96% of this sample.","Selected columns","O … PercentIdleTime CurrentDiskQueueLength …\n_Total … 96 2 …","96",""],
  ["check","Try the live disk view","Follow the file that keeps appearing.","Resource Monitor","Choose Disk","Sort by Total per second","Read the file path"],
  ["terminal","Did an app also fail?","Match the app with the time in the chart.","Selected text","Get-WinEvent -FilterHashtable @{ LogName='Application';\n  ProviderName='Application Error'; Id=1000 } `\n  -MaxEvents 1 |\n  ForEach-Object { ($_.Message -split \"`n\")[0..3] }\nFaulting application name: TextInputHost.exe, …\nException code: 0xc0000409","TextInputHost.exe",""],
  ["timeline","Pause the sync with Nga","Compare the wait before and after.","Nga","Photo app","Pause the sync together","Try the same task again"],
  ["verdict","What changed for Nga?","Keep the file path and the time.","Evidence","Photo files were being written","Next check","Watch the next sync"],
];
