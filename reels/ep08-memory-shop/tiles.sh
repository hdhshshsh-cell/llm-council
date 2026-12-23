# tile the per-shot check stills: out/s0.jpg, out/s1.jpg, out/s2.jpg
F=($(ls out/chk/a_*.jpg)); for k in 0 1 2; do rm -rf out/t$k; mkdir -p out/t$k; n=0; for x in ${F[@]:$((k*18)):18}; do cp $x out/t$k/$(printf %02d $n).jpg; n=$((n+1)); done; ffmpeg -v error -y -i out/t$k/%02d.jpg -vf tile=6x3 -frames:v 1 out/s$k.jpg; done
