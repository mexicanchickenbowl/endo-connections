set -e
d=$(dirname "$0")
get () { curl -sS --fail -o "$d/line$1.mp3" "$2" && echo "line$1 $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$d/line$1.mp3")"; }
B=https://elevenlabsusercontent.com/database/workspace/0f17789cc14246fcba060a61af62fd28/content_generation
get 01 "$B/UHe0i0C6G7ojZWpwhDWz/hEWhv23m8HbcOskDe2S7/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=leRPOCRhFsDrJqKaadFqg-ZjRgY="
get 02 "$B/rvOt42jAEDp6PAL5c9IW/KUlcK1D8mg7BkZQNSqiF/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=ymBWBd-UmUwJdFrMQ-ftYLUW4Vk="
get 03 "$B/xbScNl90ySKwUvBV04cI/5bzvibOr2NjQSsnX1Z5N/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=7xcwC__K-2h_bpJ4LzNSar7D-gQ="
get 04 "$B/YzA5ChDZsM9Fc3hW3Sit/GSWvMPva8v5PJaaBlxBv/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=Iyob-KN65ucKM7L6JqdgNlGQv4Y="
get 05 "$B/yI67Nkah1jQaffzvqq3S/SzSaWPHFCxtnFBQnpLg4/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=mRRLql_0Rrk31yxoPawmqpRanC8="
get 06 "$B/eDxX1OH654ApgkeKo2Ec/Z29mcfZIcbUAOnryZA65/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=1bk7UdraMCXuovSNoaSox1wC0gY="
get 07 "$B/clSXghafLeH9Mu6tyexv/Nkcy3cx9COY6gvEI60bP/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=pwkGL0RRA4JwAWsXwMYDQ_m5IRE="
get 08 "$B/pQ1o0wq5zi7rAxB9DjCC/YLEJqafmqunjLY5vsyy0/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=jokWmLEReao6TYq6WZWpGLc21Ws="
get 09 "$B/Q06S6VC5ka9CKBF8XkSr/v1jJWNCRPyXyfVdvCE2M/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=-1DgCvnTazmiFtDyPP7yf1CTbJ4="
get 10 "$B/xJjVUUHy6fgTaMf0iUq6/rxsfodg4OOW16ZjgHV7K/content.mp3?Expires=1798344000&KeyName=assets-cdn-key-1&Signature=Iy_Ak_aile0tNTmkGF8T_bjDKZ0="
