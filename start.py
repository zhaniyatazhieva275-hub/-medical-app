import argparse
import uvicorn


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='medical-app API')
    parser.add_argument('--host', default='127.0.0.1', help='Use 0.0.0.0 only on a trusted private demo network')
    parser.add_argument('--port', type=int, default=8000)
    args = parser.parse_args()
    uvicorn.run('backend.main:app', host=args.host, port=args.port)
