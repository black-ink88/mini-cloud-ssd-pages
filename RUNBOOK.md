# Mini Cloud 구축·검증·인수 체크리스트

## 현재 상태

- [x] 설계·시험 계획, 기술 용어집, 발표 대본과 예상 질문을 GitHub Pages에 게시했다. [설계·시험 계획](https://black-ink88.github.io/mini-cloud-ssd-pages/ssd-validation/) · [용어집](https://black-ink88.github.io/mini-cloud-ssd-pages/ssd-validation/glossary/) · [발표 대본](https://black-ink88.github.io/mini-cloud-ssd-pages/ssd-validation/presentation/)
- [x] Ubuntu Server 24.04 설치 가이드를 작성했다. Apple M5의 Lima Ubuntu ARM64에서 fio, 단일 노드 Ceph RBD·RGW, S3 PUT·GET 및 Warp, Prometheus·Grafana를 실행했다. OpenStack을 배포하고 Cinder 볼륨 생성·연결을 libvirt까지 확인했다. [실습 검증 범위](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#validation)
- [ ] **우선 검증** — Intel·AMD 물리 PC에서 KVM을 확인하고 OpenStack 게스트에 SSH로 접속한다. Cinder 볼륨을 연결한 뒤 게스트 안에서 볼륨을 식별하고 파일 읽기·쓰기와 fio를 확인한다. M5 실습에서는 게스트 SSH와 게스트 내부 fio가 남았다.
- [ ] **최종 검증** — S01~S05 실물 장비의 NIC·VLAN·MTU, Ceph 호스트 단위 3복제, 네 가지 시험 경로와 실제 SSD 성능을 확인한다. [프로젝트 완료 기준](https://black-ink88.github.io/mini-cloud-ssd-pages/ssd-validation/#deliverables)

## 1. 물리 PC에서 먼저 재현

1. **공동** — Ubuntu Server 24.04 설치 대상, OS 디스크와 시험용 빈 SSD의 일련번호 또는 WWN을 대조한다. 기존 데이터가 있다면 백업과 복원을 확인한다. 콘솔 접근을 확보하고 관리 NIC와 Provider NIC를 구분한다. [물리 PC 준비](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#physical-pc)
2. **A — 클라우드** — BIOS/UEFI의 Intel VT-x 또는 AMD-V를 켜고 Ubuntu에서 `/dev/kvm`과 `kvm-ok`를 확인한다. 한 대에 제어·컴퓨트를 함께 올릴 때는 Kolla의 `all-in-one` 인벤토리와 실제 호스트명을 사용한다. Kolla 사전 점검을 통과하면 Ubuntu 게스트를 띄워 `ACTIVE`, SSH 접속, 게스트에서 `sudo apt update`를 순서대로 확인한다. `ACTIVE`인데 접속이 안 되면 콘솔 로그, DHCP, Provider VLAN, 라우팅, 보안 그룹을 확인한다. [OpenStack 설치와 VM 부팅](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#openstack)
3. **A·B** — 접근 가능한 시험용 Ceph RBD를 준비한 뒤 Cinder를 연결한다. Cinder 및 Nova/libvirt의 Ceph 클라이언트가 클러스터와 인증 키 형식을 지원하는지 확인한다. 생성한 Cinder 볼륨 ID, 연결 상태 `in-use`, 게스트 장치 ID를 대조한다. 시험용 볼륨에만 파일을 쓰고 다시 읽은 뒤 fio JSON의 `error: 0`과 I/O 발생을 확인한다. [Cinder 연결과 게스트 시험](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#cinder)

확인한 명령·버전·결과·첫 오류를 남긴다. 물리 PC 한 대에서 시험을 끝냈다면 단일 장비 기능 검증으로 기록한다. 노드 간 통신과 3복제는 다음 단계에서 확인한다.

## 2. S01~S05 구축과 시험

- [ ] **공동 · 시작 전** — 담당자와 실제 장비를 확정한다. CPU·메모리·NIC·링크 속도, OS 디스크, 시험 SSD 모델·펌웨어·수량을 기록한다. 관리망·Provider 망·Ceph망의 IP·VIP·VLAN·MTU, ToR 포트, SSH·DNS·시각 동기화를 확인한다. Ubuntu, Kolla 컨테이너, Ceph 서버·클라이언트, 도구의 사용 버전도 기록한다.
- [ ] **B · Ceph 편입 전** — S03~S05에서 대상 디스크를 식별하고 Bare Metal fio 기준값을 확보한다. 설치 가이드의 장치 직접 시험은 읽기부터 시작한다. 직접 쓰기가 필요하면 삭제 범위를 승인받고 비워도 되는 DUT에서 실행한다. [Bare Metal 실습](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#local)
- [ ] **A · 클라우드** — S01에 제어 서비스를 구성하고 S01·S02의 Compute 상태를 확인한다. S02의 게스트에서 SSH와 패키지 다운로드를 확인한 뒤 B와 Cinder 볼륨의 게스트 I/O를 재현한다.
- [ ] **B · 스토리지** — S03~S05에 Ceph를 구성한다. OSD가 `up`·`in`이고 시험 풀의 PG가 `active+clean`인지, `size=3`·`min_size=2`와 호스트 장애 도메인이 적용됐는지 확인한다. S02에서 RBD 읽기·쓰기와, S03 RGW에 PUT·GET한 객체의 원본·다운로드 SHA-256 일치를 확인한다. [설계 결정](https://black-ink88.github.io/mini-cloud-ssd-pages/decisions/) · [Ceph 설치](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#ceph)
- [ ] **공동 · 관측** — Prometheus의 호스트와 Ceph 대상이 `UP`이고 Grafana에서 같은 지표가 조회되는지 확인한다. 기록한 UTC 시험 시작·종료 시각을 대시보드 범위에 적용해 CPU·네트워크·디스크·Ceph 상태와 대조한다. [모니터링 설치와 확인](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#monitoring)
- [ ] **A·B · 기본 측정** — 네 경로의 원본과 실행 조건을 남긴다. RBD·VM Block·S3는 한 번에 한 경로만 실행한다. 복구·재배치 중이거나 용량 경고가 있으면 비교용 측정을 미루고 원인과 재실행 조건을 기록한다. [시험 조건과 결과 기록표](https://black-ink88.github.io/mini-cloud-ssd-pages/measurements/)

| 시험 | 산출물 |
| --- | --- |
| Bare Metal fio | Ceph 편입 전 물리 SSD에서 실행한 fio JSON, DUT 모델·펌웨어와 시험 조건 |
| Host RBD | S02 호스트의 `rbd bench` 읽기·쓰기 원본과 Ceph 상태 |
| VM Block fio | S02 게스트에서 시험 볼륨을 사용한 fio JSON, 대역폭 로그, 볼륨 ID와 UTC 시각 |
| S3 Warp | 시험 객체 PUT·GET 해시 비교, Warp 원본과 PUT·GET별 결과 |

공통으로 도구 버전과 명령, 시험 시각·기간·반복 횟수, Ceph 풀·복제 설정, VM 사양, 링크·MTU, 배경 부하와 SSD 상태를 남긴다. 블록 시험은 블록 크기·큐 깊이·작업 수와 IOPS를, S3는 객체 크기·동시성과 ops/s를 기록한다. 처리량·평균·P99는 원본 도구의 단위로 표기하고, 도구가 제공하지 않는 항목에는 `N/A`를 쓴다.

## 3. 인수 확인

| 시점 | 확인할 결과 |
| --- | --- |
| 2주차 | 장비·OS·네트워크 준비와 SSH |
| 4주차 | OpenStack과 Ceph 독립 구축 |
| 6주차 | VM Block·S3 연동과 기본 모니터링 |
| 8주차 | 네 경로의 기본 측정과 운영 문서 |
| 9~10주차 | 이슈 수정·재검증과 최종 인수 |

- [ ] 공동으로 5대 인프라, VM·Cinder·S3 기능, 네 경로의 반복 실행과 원본 결과, 대시보드, 설치·운영 가이드를 확인한다.
- [ ] 최종 기록에는 각 항목의 담당자·확인일·실행 환경·결과·증빙 위치를 적는다. 막힌 항목에는 마지막 성공 단계, 실패 증상, 다음 확인과 담당자를 남긴다.
- [ ] 기본 구축·계측의 완료 여부와 제품 성능의 합격 여부를 각각 기록한다. 제품별 합격 수치를 확정하기 전에는 측정값과 오류만 보고한다. 가상 디스크 실습 수치는 실습 결과로 기록한다.
- [ ] 결과를 먼저 백업하고, 게스트에서 시험 볼륨의 마운트를 해제한 뒤 분리한다. 이어서 시험 자원과 임시 접근 권한을 정리한다. 제어 노드·RGW 단일 구성과 저장 호스트 장애 시 3복제 복원 조건은 인수 문서에 남긴다. [시험 종료 절차](https://black-ink88.github.io/mini-cloud-ssd-pages/ubuntu-install/#finish)

## 문서 갱신과 게시

1. 원격 `main`을 기준으로 변경한다. 설계 본문은 `ssd-validation/index.html`, 용어집과 발표 대본은 그 아래 `glossary/`와 `presentation/`, 명령 예제는 `ubuntu-install/index.html`에 있다. 상태와 인수 조건은 이 파일에서 갱신한다.
2. 변경한 파일과 문서 간 링크·목차를 확인하고, HTML은 브라우저에서 로컬 미리보기를 확인한다. 공개 저장소에는 예시 설정과 공개 가능한 요약을 커밋한다. 실제 IP·일련번호·키링·토큰·자격 증명·민감한 로그 원본은 접근 제한 저장소에 따로 보관한다.
3. 검토한 변경분을 커밋하고 일반 push로 `main`에 올린다. [Pages 배포 기록](https://github.com/black-ink88/mini-cloud-ssd-pages/actions/workflows/pages/pages-build-deployment)에서 해당 커밋의 배포 성공을 확인한다.
4. [공개 홈](https://black-ink88.github.io/mini-cloud-ssd-pages/) 및 변경한 URL을 로그아웃 상태에서 열어 HTTP 200과 링크 동작을 확인한다. 정적 HTML은 공개 응답을 내려받아 해당 커밋의 파일과 `cmp`로 대조할 수 있다.
