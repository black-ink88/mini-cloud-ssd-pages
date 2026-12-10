# Mini Cloud SSD 검증

OpenStack VM의 블록 볼륨과 S3 객체가 같은 Ceph 저장소를 사용하는 5대 서버 시험 환경이다. 설계와 발표 자료를 공개했고, Ubuntu 설치 절차 일부를 Apple M5의 ARM64 실습 환경에서 확인했다. **물리 PC에서의 구축, 게스트 내부 I/O, 5대 랙의 실제 SSD 성능 측정은 남아 있다.**

| 목적 | 문서 |
| --- | --- |
| 지금 할 일과 인수 기준 확인 | [구축·검증·인수 체크리스트](RUNBOOK.md) |
| Ubuntu 설치와 명령 실행 | [Ubuntu 설치 가이드](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/) |
| 5대 구성과 10주 일정 확인 | [설계·시험 계획](https://black-ink88.github.io/mini-cloud-ssd-pages/ssd-validation/) |
| 보고·발표 준비 | [발표 대본과 예상 질문](https://black-ink88.github.io/mini-cloud-ssd-pages/ssd-validation/presentation/) · [기술 용어집](https://black-ink88.github.io/mini-cloud-ssd-pages/ssd-validation/glossary/) |
| 운영 상태 확인 및 측정 결과 기록 | [설치·운영 개요](https://black-ink88.github.io/mini-cloud-ssd-pages/operations/) · [시험 조건과 결과 기록표](https://black-ink88.github.io/mini-cloud-ssd-pages/measurements/) |

실제 장비가 준비되면 **Ubuntu에서 KVM과 NIC 확인 → OpenStack VM 부팅과 게스트 SSH → Cinder 시험 볼륨 연결과 게스트 fio** 순서로 먼저 재현한다. 5대 랙에서는 Ceph 편입 전에 Bare Metal 기준값을 확보한 뒤 RBD·VM Block·S3를 시험한다. [GitHub Pages 홈](https://black-ink88.github.io/mini-cloud-ssd-pages/)

GitHub Pages 홈은 `index.html`에서 관리한다. 이전 기획안, 기초 안내, 용어집, 구성도, 설계 결정 주소는 해당 주제의 최신 문서로 연결한다.

이 저장소의 `main` 브랜치 루트가 GitHub Pages에 배포된다. 변경 검토와 게시 확인 방법은 [문서 갱신과 게시](RUNBOOK.md#문서-갱신과-게시)에 있다.
