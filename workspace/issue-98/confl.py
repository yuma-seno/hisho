import sys
p=sys.argv[1]
lines=open(p,encoding='utf-8').read().split('\n')
i=0; n=0
while i < len(lines):
    if lines[i].startswith('<<<<<<<'):
        n+=1
        start=i
        j=i
        while not lines[j].startswith('>>>>>>>'): j+=1
        print(f"===== conflict {n} ({p}:{start+1}-{j+1}) =====")
        for k in range(start, j+1):
            print(f"{k+1}\t{lines[k]}")
        i=j+1
    else:
        i+=1
