<?php

namespace App\Http\Controllers;

use App\Http\Requests\SearchMemberRequest;
use App\Http\Requests\StoreMemberRequest;
use App\Http\Requests\UpdateMemberRequest;
use App\Http\Resources\MemberResource;
use App\Http\Resources\MessageResource;
use App\Services\MemberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MemberController extends MainController
{
    public function __construct(private MemberService $service) {}

    public function index(SearchMemberRequest $request): AnonymousResourceCollection
    {
        return MemberResource::collection($this->service->all($request->validated('q') ?? ''));
    }

    public function show(int $member): MemberResource
    {
        return new MemberResource($this->service->find($member));
    }

    public function store(StoreMemberRequest $request): JsonResponse
    {
        return (new MemberResource($this->service->create($request->validated())))->response()->setStatusCode(201);
    }

    public function update(UpdateMemberRequest $request, int $member): MemberResource
    {
        return new MemberResource($this->service->update($member, $request->validated()));
    }

    public function destroy(int $member): MessageResource
    {
        $this->service->delete($member);

        return new MessageResource('deleted');
    }
}
