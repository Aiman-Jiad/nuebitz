FROM i386/debian:bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive
RUN rm -f /etc/dpkg/dpkg.cfg.d/docker && apt-get -o APT::Update::Error-Mode=any -o Acquire::Retries=3 update && apt-get install -y --no-install-recommends \
  linux-image-686 systemd-sysv sudo iproute2 curl wget netcat-openbsd man-db manpages bind9-dnsutils dnsmasq-base \
  tcpdump nmap procps iputils-ping traceroute less python3 && apt-get install -y --reinstall coreutils grep findutils procps
RUN useradd -m -s /bin/bash -G systemd-journal learner && passwd -l root && mkdir -p /srv/www /etc/systemd/system/serial-getty@ttyS0.service.d \
 && echo 'NueBitz practice server' > /srv/www/index.html \
 && echo 'learner ALL=(root) NOPASSWD: /usr/bin/tcpdump, /usr/bin/systemctl restart practice-web' > /etc/sudoers.d/learner \
 && printf 'buy cable\ntest router\n' > /home/learner/notes.txt \
 && printf 'INFO service started\nINFO listening on 127.0.0.1:8000\nERROR database timeout\n' > /home/learner/app.log \
 && chown learner: /home/learner/notes.txt /home/learner/app.log \
 && printf '[Service]\nExecStart=\nExecStart=-/sbin/agetty --autologin learner --noissue --noclear -s %%I 115200 vt102\n' > /etc/systemd/system/serial-getty@ttyS0.service.d/auto.conf \
 && printf '[Service]\nUser=nobody\nWorkingDirectory=/srv/www\nExecStart=/usr/bin/python3 -u -m http.server 8000 --bind 127.0.0.1\n[Install]\nWantedBy=multi-user.target\n' > /etc/systemd/system/practice-web.service \
 && printf '[Service]\nExecStart=/usr/sbin/dnsmasq -k --listen-address=127.0.0.1 --bind-interfaces --no-resolv --address=/lab.test/127.0.0.1\n[Install]\nWantedBy=multi-user.target\n' > /etc/systemd/system/practice-dns.service \
 && systemctl enable practice-web practice-dns serial-getty@ttyS0
# 9p boot, copied from github.com/copy/v86 tools/docker/debian (BSD-2-Clause)
# 9p Filesystem Boot Configuration
# the boot script switches on the kernel command line: root=host9p mounts the
# 9p filesystem, anything else falls back to the standard disk boot
RUN printf '%s\n' 9p 9pnet 9pnet_virtio virtio virtio_ring virtio_pci | tee -a /etc/initramfs-tools/modules

RUN printf '%s\n' \
    '#!/bin/sh' \
    'case $1 in prereqs) exit 0;; esac' \
    '. /scripts/functions' \
    'if [ "${ROOT}" = "host9p" ]; then' \
    '    mkdir -p ${rootmnt}' \
    '    mount -n -t 9p -o trans=virtio,version=9p2000.L,cache=loose,rw host9p ${rootmnt}' \
    'else' \
    '    . /scripts/local' \
    'fi' \
    > /etc/initramfs-tools/scripts/boot-9p && \
    chmod +x /etc/initramfs-tools/scripts/boot-9p

RUN echo 'BOOT=boot-9p' | tee -a /etc/initramfs-tools/initramfs.conf
RUN update-initramfs -u
