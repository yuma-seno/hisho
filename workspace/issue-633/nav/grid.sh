cd /tmp/atomaton-workspace/nav
ffmpeg -loglevel error -y -i pc-yours.png -i pc-chat.png -i pc-agent.png -i pc-flow.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack,scale=1600:-1" -frames:v 1 grid-pc.png
ffmpeg -loglevel error -y -i sp-yours.png -i sp-chat.png -i sp-agent.png -i sp-flow.png -i sp-changes.png -i pc-changes.png -filter_complex "[0][1][2][3][4]hstack=5" -frames:v 1 grid-sp.png
